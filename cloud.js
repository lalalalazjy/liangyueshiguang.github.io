(function () {
  const config = window.APP_CONFIG || {};
  const configured = Boolean(
    config.supabaseUrl &&
    config.supabasePublishableKey &&
    !config.supabaseUrl.includes("你的")
  );
  const provider = "supabase";

  let client = null;
  let user = null;
  let profile = null;
  let membership = null;
  let memberProfiles = {};
  let remoteCallback = null;
  let statusCallback = null;
  let saveTimer = null;
  let realtimeChannel = null;
  let realtimeTimer = null;
  let photoSyncVerified = false;
  const uuid = () => (
    globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`
  );
  const fromPairs = pairs => {
    const result = {};
    pairs.forEach(([key, value]) => { result[key] = value; });
    return result;
  };

  function status() {
    return {
      configured,
      provider,
      signedIn: Boolean(user),
      user,
      profile,
      memberProfiles,
      membership,
      space: membership?.space || null,
      ready: Boolean(configured && user && membership)
    };
  }

  function emitStatus(extra = {}) {
    statusCallback?.({ ...status(), ...extra });
  }

  function normalizeUsername(username) {
    const normalized = String(username || "").trim().toLowerCase();
    if (!/^[a-z][a-z0-9_-]{2,23}$/.test(normalized)) {
      throw new Error("用户名格式不正确");
    }
    return normalized;
  }

  function usernameEmail(username) {
    return `${normalizeUsername(username)}@${config.usernameDomain || "couple.local"}`;
  }

  function usernameFromUser(account) {
    return account?.user_metadata?.username
      || account?.email?.split("@")[0]?.toUpperCase()
      || "MEMBER";
  }

  function storageObjectPath(bucket, value) {
    const raw = String(value || "").trim();
    if (!raw) return "";
    const decode = input => {
      try { return decodeURIComponent(input); } catch { return input; }
    };
    if (!/^https?:\/\//i.test(raw)) {
      const clean = raw.replace(/^\/+/, "");
      const bucketPrefix = `${bucket}/`;
      return clean.startsWith(bucketPrefix) ? clean.slice(bucketPrefix.length) : clean;
    }
    try {
      const url = new URL(raw);
      const match = url.pathname.match(
        /\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+)$/
      );
      if (match && decode(match[1]) === bucket) return decode(match[2]);
      const marker = `/${bucket}/`;
      const markerIndex = url.pathname.indexOf(marker);
      if (markerIndex >= 0) return decode(url.pathname.slice(markerIndex + marker.length));
    } catch {}
    return raw;
  }

  async function signedUrl(bucket, path) {
    const storagePath = storageObjectPath(bucket, path);
    if (!storagePath) return null;
    const result = await client.storage.from(bucket).createSignedUrl(storagePath, 60 * 60 * 24 * 7);
    return result.error ? null : result.data.signedUrl;
  }

  function avatarThumbnailPath(path) {
    return path ? path.replace(/\.[^./]+$/, "-thumb.webp") : null;
  }

  async function makeAvatarThumbnail(sourceUrl) {
    if (!sourceUrl) return null;
    try {
      const response = await fetch(sourceUrl, { cache: "no-store" });
      if (!response.ok) return null;
      const bitmap = await createImageBitmap(await response.blob());
      const size = 256;
      const scale = Math.min(size / bitmap.width, size / bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise(resolve =>
        canvas.toBlob(resolve, "image/webp", 0.82)
      );
      if (!blob) return null;
      return {
        file: new File([blob], "avatar-thumb.webp", { type: "image/webp" }),
        url: URL.createObjectURL(blob)
      };
    } catch {
      return null;
    }
  }

  async function readMembership() {
    const result = await client.rpc("get_my_couple_space");
    if (result.error) throw result.error;
    return result.data || null;
  }

  async function readMemberProfiles() {
    if (!client || !membership) return {};
    const membersResult = await client
      .from("space_members")
      .select("user_id,member_key")
      .eq("space_id", membership.space_id);
    if (membersResult.error) throw membersResult.error;
    const members = membersResult.data || [];
    if (!members.length) return {};
    const profileResult = await client
      .from("profiles")
      .select("id,username,display_name,avatar_path")
      .in("id", members.map(item => item.user_id));
    if (profileResult.error) throw profileResult.error;
    const profilesById = new Map((profileResult.data || []).map(item => [item.id, item]));
    const entries = await Promise.all(members.map(async member => {
      const item = profilesById.get(member.user_id) || {};
      const avatarUrl = item.avatar_path ? await signedUrl("avatars", item.avatar_path) : null;
      let avatarThumbUrl = item.avatar_path
        ? await signedUrl("avatars", avatarThumbnailPath(item.avatar_path))
        : null;
      if (!avatarThumbUrl && avatarUrl) {
        avatarThumbUrl = (await makeAvatarThumbnail(avatarUrl))?.url || avatarUrl;
      }
      return [member.member_key, {
        ...item,
        id: member.user_id,
        member_key: member.member_key,
        avatar_url: avatarUrl,
        avatar_thumb_url: avatarThumbUrl
      }];
    }));
    return fromPairs(entries);
  }

  async function bootstrap() {
    if (!client) return status();
    const sessionResult = await client.auth.getSession();
    if (sessionResult.error) throw sessionResult.error;
    user = sessionResult.data.session?.user || null;
    profile = null;
    membership = null;
    memberProfiles = {};

    if (user) {
      const username = usernameFromUser(user);
      const existing = await client.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) {
        profile = existing.data;
      } else {
        const inserted = await client.from("profiles").insert({
          id: user.id,
          username,
          display_name: user.user_metadata?.display_name || username
        }).select().single();
        if (inserted.error) throw inserted.error;
        profile = inserted.data;
      }
      if (profile.avatar_path) {
        profile.avatar_url = await signedUrl("avatars", profile.avatar_path);
        profile.avatar_thumb_url = await signedUrl("avatars", avatarThumbnailPath(profile.avatar_path));
        if (!profile.avatar_thumb_url && profile.avatar_url) {
          const thumbnail = await makeAvatarThumbnail(profile.avatar_url);
          if (thumbnail) {
            try {
              const uploaded = await uploadAvatarThumbnail(
                profile.avatar_path,
                thumbnail.file
              );
              profile.avatar_thumb_url = uploaded?.url || thumbnail.url;
            } catch {
              profile.avatar_thumb_url = thumbnail.url;
            }
          }
        }
      }
      membership = await readMembership();
      if (membership) {
        try {
          memberProfiles = await readMemberProfiles();
        } catch (error) {
          console.warn("Member profiles unavailable", error);
          memberProfiles = {
            [membership.member_key]: {
              ...profile,
              member_key: membership.member_key
            }
          };
        }
      }
      await shareHealthFinanceRecords();
      subscribe();
    }

    emitStatus();
    return status();
  }

  function subscribe() {
    if (!client || !membership) return;
    if (realtimeChannel) client.removeChannel(realtimeChannel);
    realtimeChannel = client
      .channel(`space-records:${membership.space_id}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "records",
        filter: `space_id=eq.${membership.space_id}`
      }, () => {
        clearTimeout(realtimeTimer);
        realtimeTimer = setTimeout(() => remoteCallback?.(), 1600);
      })
      .subscribe();
  }
  async function shareHealthFinanceRecords() {
    if (!client || !membership || !user) return;
    const result = await client
      .from("records")
      .update({ visibility: "shared", updated_at: new Date().toISOString() })
      .eq("space_id", membership.space_id)
      .eq("creator_id", user.id)
      .eq("visibility", "private")
      .in("type", ["expense", "sleep"])
      .select("client_id");
    if (result.error) throw result.error;
    if (result.data?.length) await touchSpaceVersion();
  }

  async function init(options = {}) {
    remoteCallback = options.onRemoteChange;
    statusCallback = options.onStatus;
    if (!configured) {
      emitStatus();
      return status();
    }
    if (!window.supabase?.createClient) throw new Error("Supabase SDK 未加载");

    client = window.supabase.createClient(
      config.supabaseUrl,
      config.supabasePublishableKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    );

    client.auth.onAuthStateChange(() => {
      setTimeout(async () => {
        try {
          await bootstrap();
        } catch (error) {
          console.error("Supabase auth refresh failed", error);
          emitStatus({ syncError: error.message });
        }
      }, 0);
    });

    return bootstrap();
  }

  async function signIn(username, password) {
    if (!client) throw new Error("请先配置 Supabase");
    const result = await client.auth.signInWithPassword({
      email: usernameEmail(username),
      password
    });
    if (result.error) throw result.error;
    user = result.data.user;
    await bootstrap();
    return result.data;
  }

  async function signOut() {
    if (!client) return;
    const result = await client.auth.signOut();
    if (result.error) throw result.error;
    if (realtimeChannel) client.removeChannel(realtimeChannel);
    realtimeChannel = null;
    user = null;
    profile = null;
    membership = null;
    memberProfiles = {};
    emitStatus();
  }

  async function createSpace(name, togetherSince) {
    if (!client || !user) throw new Error("请先登录");
    const result = await client.rpc("create_couple_space", {
      space_name: name,
      together_date: togetherSince || null
    });
    if (result.error) throw result.error;
    await bootstrap();
    return result.data;
  }

  async function joinSpace(inviteCode) {
    if (!client || !user) throw new Error("请先登录");
    const result = await client.rpc("join_couple_space", {
      code: String(inviteCode || "").trim().toUpperCase()
    });
    if (result.error) throw result.error;
    await bootstrap();
    return result.data;
  }

  async function uploadFile(bucket, path, file) {
    const result = await client.storage.from(bucket).upload(path, file, {
      cacheControl: "31536000",
      upsert: false,
      contentType: file.type
    });
    if (result.error) throw result.error;
    return signedUrl(bucket, path);
  }

  async function uploadAvatar(file, thumbnailFile = null) {
    if (!client || !user) throw new Error("请先登录");
    if (!file?.size) return null;
    if (file.size > 2 * 1024 * 1024) throw new Error("头像图片不能超过 2MB");
    const extension = file.type === "image/webp" ? "webp" : "jpg";
    const base = `${user.id}/${uuid()}`;
    const path = `${base}.${extension}`;
    const url = await uploadFile("avatars", path, file);
    let thumbPath = null;
    let thumbUrl = url;
    if (thumbnailFile?.size) {
      thumbPath = `${base}-thumb.webp`;
      thumbUrl = await uploadFile("avatars", thumbPath, thumbnailFile);
    }
    return { path, url, thumbPath, thumbUrl };
  }

  async function uploadAvatarThumbnail(avatarPath, thumbnailFile) {
    if (!client || !user) throw new Error("请先登录");
    if (!avatarPath?.startsWith(`${user.id}/`) || !thumbnailFile?.size) return null;
    const thumbPath = avatarThumbnailPath(avatarPath);
    const result = await client.storage.from("avatars").upload(thumbPath, thumbnailFile, {
      cacheControl: "31536000",
      upsert: true,
      contentType: "image/webp"
    });
    if (result.error) throw result.error;
    return { path: thumbPath, url: await signedUrl("avatars", thumbPath) };
  }

  async function updateProfile(displayName, avatarFile, avatarThumbnailFile = null) {
    if (!client || !user) throw new Error("请先登录");
    const avatar = avatarFile?.size ? await uploadAvatar(avatarFile, avatarThumbnailFile) : null;
    const name = String(displayName || "").trim() || profile?.username || "成员";
    const changes = { display_name: name, updated_at: new Date().toISOString() };
    if (avatar) changes.avatar_path = avatar.path;
    const result = await client.from("profiles").update(changes).eq("id", user.id).select().single();
    if (result.error) throw result.error;
    await client.auth.updateUser({
      data: {
        username: profile?.username || usernameFromUser(user),
        display_name: name
      }
    });
    profile = {
      ...result.data,
      avatar_url: avatar?.url || profile?.avatar_url || null,
      avatar_thumb_url: avatar?.thumbUrl || profile?.avatar_thumb_url || profile?.avatar_url || null
    };
    if (membership?.member_key) {
      memberProfiles = {
        ...memberProfiles,
        [membership.member_key]: {
          ...profile,
          member_key: membership.member_key
        }
      };
    }
    emitStatus();
    return profile;
  }

  function cloudPayload(value) {
    return JSON.parse(JSON.stringify(value, function (key, item) { return (
      key === "localThumbUrl"
      || key === "offlineId"
      || key === "pendingUpload"
      || key === "coverOfflineId"
      || key === "coverPendingUpload"
      || key === "_pendingAction"
      || key === "_cloudUpdatedAt"
      || (key === "url" && this?.path)
      || (key === "thumbUrl" && this?.thumbPath)
      || (key === "cover" && this?.coverPath)
        ? undefined
        : item
    ); }));
  }

  async function ensurePhotoSyncReady() {
    if (photoSyncVerified) return;
    const result = await client.rpc("get_photo_sync_version");
    if (result.error || Number(result.data) !== 67) {
      throw new Error("请先在 Supabase 执行 v67 文件夹中的 supabase-upgrade-v67.sql；本机改动已保留，不会覆盖云端相册");
    }
    photoSyncVerified = true;
  }

  function recordRows(state) {
    if (!membership || !user) return [];
    const rows = [];
    const add = (type, item, fallbackVisibility = "shared") => {
      rows.push({
        space_id: membership.space_id,
        type,
        client_id: item.id,
        creator_id: item.creatorId || user.id,
        visibility: item.visibility || fallbackVisibility,
        payload: cloudPayload(item),
        updated_at: new Date().toISOString()
      });
    };

    (state.tasks || []).forEach(item => add("task", item));
    (state.wishes || []).forEach(item => add("wish", item));
    (state.goals || []).forEach(item => add("goal", item));
    (state.messages || []).forEach(item => add("message", item));
    (state.memories || []).forEach(item => add("memory", item));
    (state.notes || []).forEach(item => add("note", item));
    (state.expenses || []).forEach(item => add("expense", { ...item, visibility: "shared" }, "shared"));
    (state.intimacy || []).forEach(item => add("intimacy", item, "shared"));

    const photos = [...new Map(
      [...(state.homePhotos || []), state.homePhoto]
        .filter(item => item && (item.id || item.path || item.url || item.offlineId))
        .map(item => [String(item.id || item.path || item.url || item.offlineId), item])
    ).values()];
    photos.forEach(photo => {
      const photoId = String(photo.id || photo.path || photo.url || photo.offlineId);
      const { creatorId, ...photoPayload } = photo;
      rows.push({
        space_id: membership.space_id,
        type: "home_photo",
        client_id: photoId,
        creator_id: photo.creatorId || user.id,
        visibility: "shared",
        payload: cloudPayload({
          ...photoPayload,
          id: photoId,
          kind: photo.kind || "image",
          url: photo.url || "",
          thumbUrl: photo.thumbUrl || "",
          visibility: "shared"
        }),
        updated_at: new Date().toISOString()
      });
    });
    add("home_cover", {
      id: "selected",
      photoKey: state.homePhoto?.id || state.homePhoto?.path || state.homePhoto?.url || null
    });

    add("space_settings", cloudPayload({
      id: "home-settings",
      creatorId: state.homeSettingsCreatorId || user.id,
      quoteMode: state.quoteMode || "daily",
      customQuote: state.customQuote || "",
      togetherSince: state.togetherSince || null,
      financeBudgets: state.financeBudgets || {},
      futureOpenEvents: state.futureOpenEvents || []
    }));

    const sleepReports = state.sleepReports?.length ? state.sleepReports : (state.sleep?.month ? [state.sleep] : []);
    sleepReports.forEach(report => rows.push({
      space_id: membership.space_id,
      type: "sleep",
      client_id: report.cloudId || `sleep:${report.owner || membership.member_key || "a"}:${report.month}`,
      creator_id: report.creatorId || user.id,
      visibility: "shared",
      payload: cloudPayload(report),
      updated_at: new Date().toISOString()
    }));
    return rows;
  }

  const recordKey = (type, clientId) => `${type}:${clientId}`;

  async function getRecordVersions() {
    if (!client || !membership) return {};
    await ensurePhotoSyncReady();
    const result = await client
      .from("records")
      .select("type,client_id,updated_at")
      .eq("space_id", membership.space_id);
    if (result.error) throw result.error;
    return fromPairs(
      result.data.map(row => [recordKey(row.type, row.client_id), row.updated_at])
    );
  }

  async function readRecord(type, clientId) {
    if (!client || !membership) return null;
    const result = await client
      .from("records")
      .select("type,client_id,payload,visibility,creator_id,updated_at")
      .eq("space_id", membership.space_id)
      .eq("type", type)
      .eq("client_id", clientId)
      .maybeSingle();
    if (result.error) throw result.error;
    return result.data || null;
  }

  async function getSpaceVersion() {
    if (!client || !membership) return "";
    const marker = await client
      .from("records")
      .select("updated_at")
      .eq("space_id", membership.space_id)
      .eq("type", "space_settings")
      .eq("client_id", "sync-version")
      .maybeSingle();
    if (marker.error) throw marker.error;
    if (marker.data) return marker.data.updated_at || "";

    const latest = await client
      .from("records")
      .select("updated_at")
      .eq("space_id", membership.space_id)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (latest.error) throw latest.error;
    return latest.data?.updated_at || "";
  }

  async function touchSpaceVersion() {
    if (!client || !user || !membership) return "";
    const version = `${new Date().toISOString()}:${uuid()}`;
    const result = await client.from("records").upsert({
      space_id: membership.space_id,
      type: "space_settings",
      client_id: "sync-version",
      creator_id: user.id,
      visibility: "shared",
      payload: { version },
      updated_at: new Date().toISOString()
    }, {
      onConflict: "space_id,type,client_id"
    }).select("updated_at").single();
    if (result.error) throw result.error;
    return version;
  }

  async function saveRecord(row, expectedUpdatedAt = null, force = false) {
    if (!client || !user || !membership) throw new Error("请先登录并进入情侣空间");
    await ensurePhotoSyncReady();
    const current = await client
      .from("records")
      .select("updated_at,creator_id,payload")
      .eq("space_id", membership.space_id)
      .eq("type", row.type)
      .eq("client_id", row.client_id)
      .maybeSingle();
    if (current.error) throw current.error;
    if (row.type === "home_cover") {
      const result = await client.from("records").upsert({
        ...row,
        space_id: membership.space_id,
        creator_id: user.id,
        updated_at: new Date().toISOString()
      }, { onConflict: "space_id,type,client_id" }).select("updated_at").single();
      if (result.error) throw result.error;
      return { conflict: false, updatedAt: result.data.updated_at };
    }
    if (row.type === "home_photo" && current.data?.payload?.deleted && !force) {
      return { conflict: true, remoteUpdatedAt: current.data.updated_at };
    }

    if (!force) {
      if (expectedUpdatedAt && current.data?.updated_at !== expectedUpdatedAt) {
        return { conflict: true, remoteUpdatedAt: current.data?.updated_at || null };
      }
      if (!expectedUpdatedAt && current.data) {
        return { conflict: true, remoteUpdatedAt: current.data.updated_at };
      }
    }

    const values = {
      space_id: membership.space_id,
      type: row.type,
      client_id: row.client_id,
      creator_id: current.data?.creator_id || row.creator_id || user.id,
      visibility: row.visibility || "shared",
      payload: cloudPayload(row.payload),
      updated_at: new Date().toISOString()
    };

    let result;
    if (current.data) {
      let query = client
        .from("records")
        .update({
          visibility: values.visibility,
          payload: values.payload,
          updated_at: values.updated_at
        })
        .eq("space_id", membership.space_id)
        .eq("type", row.type)
        .eq("client_id", row.client_id);
      if (!force) query = query.eq("updated_at", current.data.updated_at);
      result = await query.select("updated_at").maybeSingle();
      if (!result.error && !result.data) {
        return { conflict: true, remoteUpdatedAt: null };
      }
    } else {
      result = await client.from("records").insert(values).select("updated_at").single();
      if (result.error?.code === "23505") {
        return { conflict: true, remoteUpdatedAt: null };
      }
    }
    if (result.error) throw result.error;
    return { conflict: false, updatedAt: result.data.updated_at };
  }

  async function deleteRecordVersioned(type, clientId, expectedUpdatedAt = null, force = false) {
    if (!client || !membership) return { conflict: false, deleted: false };
    await ensurePhotoSyncReady();
    const current = await client
      .from("records")
      .select("updated_at,payload")
      .eq("space_id", membership.space_id)
      .eq("type", type)
      .eq("client_id", clientId)
      .maybeSingle();
    if (current.error) throw current.error;
    if (!current.data) return { conflict: false, deleted: false };
    if (type === "home_photo" && current.data.payload?.deleted) return { conflict: false, deleted: false };
    if (!force && (!expectedUpdatedAt || current.data.updated_at !== expectedUpdatedAt)) {
      return { conflict: true, remoteUpdatedAt: current.data.updated_at };
    }
    if (type === "home_photo") {
      const result = await client.from("records")
        .update({
          payload: { ...current.data.payload, deleted: true, deletedAt: new Date().toISOString() },
          updated_at: new Date().toISOString()
        })
        .eq("space_id", membership.space_id).eq("type", type).eq("client_id", clientId)
        .eq("updated_at", current.data.updated_at).select("updated_at").maybeSingle();
      if (result.error) throw result.error;
      return { conflict: !result.data, deleted: Boolean(result.data) };
    }
    const result = await client
      .from("records")
      .delete()
      .eq("space_id", membership.space_id)
      .eq("type", type)
      .eq("client_id", clientId)
      .eq("updated_at", current.data.updated_at).select("client_id");
    if (result.error) throw result.error;
    return { conflict: !result.data?.length, deleted: Boolean(result.data?.length) };
  }

  async function saveState(state) {
    throw new Error("v67 禁止整份数据覆盖上传，请使用逐条增量同步");
  }

  function queueSave(state) {
    if (!status().ready) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveState(state).catch(error => {
        console.error("Supabase sync failed", error);
        emitStatus({ syncError: error.message });
      });
    }, 650);
  }

  async function deleteRecord(type, clientId) {
    if (!client || !membership) return;
    const result = await client
      .from("records")
      .delete()
      .eq("space_id", membership.space_id)
      .eq("type", type)
      .eq("client_id", clientId);
    if (result.error) throw result.error;
    await touchSpaceVersion();
  }

  async function deleteMedia(paths) {
    const files = [...new Set((paths || []).filter(Boolean))];
    // Keep originals referenced by the recovery history; sync only removes record references.
    return { retainedForRecovery: files.length };
  }

  async function saveFutureLetter(letter) {
    if (!client || !user || !membership) throw new Error("请先登录并进入情侣空间");
    const result = await client.rpc("create_future_letter", {
      letter_client_id: letter.id,
      letter_title: letter.title,
      receiver: letter.receiver,
      open_day: letter.openDate,
      letter_content: letter.text
    });
    if (result.error) throw result.error;
    return result.data;
  }

  async function updateFutureLetter(letter) {
    if (!client || !user || !membership) throw new Error("请先登录并进入情侣空间");
    const result = await client.rpc("update_future_letter", {
      letter_client_id: letter.id,
      letter_title: letter.title,
      receiver: letter.receiver,
      open_day: letter.openDate,
      letter_content: letter.text
    });
    if (result.error) throw result.error;
    return result.data;
  }

  async function deleteFutureLetter(clientId) {
    if (!client || !user || !membership) throw new Error("请先登录并进入情侣空间");
    const result = await client.rpc("delete_future_letter", { letter_client_id: clientId });
    if (result.error) {
      if (result.error.code === "PGRST202" || /could not find the function.*delete_future_letter/i.test(result.error.message || "")) {
        throw new Error("Supabase 还没有安装未来信件删除函数。请先运行随最新版提供的 v27 数据库修复 SQL，然后刷新网页。");
      }
      throw result.error;
    }
  }

  function collectMediaPaths(rows) {
    const paths = [];
    rows.forEach(row => {
      const payload = row.payload || {};
      if (payload.coverPath) paths.push(payload.coverPath);
      if (payload.imagePath) paths.push(payload.imagePath);
      if (payload.thumbPath) paths.push(payload.thumbPath);
      if (payload.homePhoto?.path) paths.push(payload.homePhoto.path);
      if (payload.homePhoto?.thumbPath) paths.push(payload.homePhoto.thumbPath);
      (payload.homePhotos || []).forEach(photo => {
        if (photo.path) paths.push(photo.path);
        if (photo.thumbPath) paths.push(photo.thumbPath);
      });
      (payload.images || []).forEach(image => {
        if (image.path) paths.push(image.path);
        if (image.thumbPath) paths.push(image.thumbPath);
      });
      (payload.media || []).forEach(media => {
        if (media.path) paths.push(media.path);
        if (media.thumbPath) paths.push(media.thumbPath);
      });
      (payload.attachments || []).forEach(attachment => {
        if (attachment.path) paths.push(attachment.path);
        if (attachment.thumbPath) paths.push(attachment.thumbPath);
      });
      (payload.records || []).forEach(record => (record.images || []).forEach(image => {
        if (image.path) paths.push(image.path);
        if (image.thumbPath) paths.push(image.thumbPath);
      }));
    });
    return [...new Set(paths)];
  }

  async function signedUrlMap(paths) {
    const map = new Map();
    if (!paths.length) return map;
    const pairs = paths
      .map(original => ({ original, path: storageObjectPath("couple-media", original) }))
      .filter(item => item.path);
    const uniquePaths = [...new Set(pairs.map(item => item.path))];
    const setUrl = (path, url) => {
      if (!url) return;
      pairs.filter(item => item.path === path).forEach(item => map.set(item.original, url));
    };
    for (let index = 0; index < uniquePaths.length; index += 40) {
      const chunk = uniquePaths.slice(index, index + 40);
      const result = await client.storage
        .from("couple-media")
        .createSignedUrls(chunk, 60 * 60 * 24 * 7);
      if (!result.error) {
        (result.data || []).forEach(item => setUrl(item.path, item.signedUrl));
      }
    }
    const unresolved = pairs.filter(item => !map.has(item.original));
    await Promise.all(unresolved.map(async ({ original, path }) => {
      const single = await client.storage
        .from("couple-media")
        .createSignedUrl(path, 60 * 60 * 24 * 7);
      if (!single.error && single.data?.signedUrl) {
        map.set(original, single.data.signedUrl);
      }
    }));
    return map;
  }

  async function getMediaUrls(paths) {
    if (!client || !membership) return {};
    const uniquePaths = [...new Set((paths || []).filter(Boolean))];
    const urls = await signedUrlMap(uniquePaths);
    return fromPairs([...urls.entries()]);
  }

  async function getMediaUrl(path) {
    if (!path) return "";
    const urls = await getMediaUrls([path]);
    return urls[path] || "";
  }

  async function loadState() {
    if (!client || !user || !membership) return null;
    await ensurePhotoSyncReady();
    const result = await client
      .from("records")
      .select("type,client_id,payload,visibility,creator_id,updated_at")
      .eq("space_id", membership.space_id)
      .order("updated_at", { ascending: true });
    if (result.error) throw result.error;
    const lettersResult = await client.rpc("get_my_future_letters");
    if (lettersResult.error) throw lettersResult.error;
    if (!result.data.length && !(lettersResult.data || []).length) return null;

    const recordVersions = fromPairs(
      result.data.map(row => [recordKey(row.type, row.client_id), row.updated_at])
    );
    const syncMarker = result.data.find(
      row => row.type === "space_settings" && row.client_id === "sync-version"
    );
    const next = {
      togetherSince: membership.space?.together_since,
      tasks: [],
      wishes: [],
      goals: [],
      expenses: [],
      messages: [],
      memories: [],
      notes: [],
      futureLetters: lettersResult.data || [],
      intimacy: [],
      sleepReports: [],
      quoteMode: "daily",
      customQuote: "",
      homePhoto: null,
      homePhotos: [],
      homeCoverKey: null,
      financeBudgets: {},
      futureOpenEvents: [],
      homeSettingsCreatorId: null,
      __recordVersions: recordVersions,
      __spaceVersion: syncMarker?.payload?.version
        || syncMarker?.updated_at
        || result.data[result.data.length - 1]?.updated_at
        || ""
    };
    const legacyHomePhotos = [];
    const granularHomePhotos = [];
    const granularHomePhotoDeletes = new Set();
    const homePhotoDeletes = new Set();

    const albumRows = new Map();
    for (const row of result.data) {
      const payload = { ...row.payload, visibility: row.visibility, creatorId: row.creator_id };
      if (row.type === "space_settings" && row.client_id.startsWith("home-photo:")) {
        const key = decodeURIComponent(row.client_id.slice("home-photo:".length));
        if (payload.deleted) {
          granularHomePhotoDeletes.add(key);
        } else {
          granularHomePhotos.push({
            ...payload,
            id: payload.id || key,
            url: payload.url || "",
            thumbUrl: payload.thumbUrl || ""
          });
        }
        continue;
      }
      if (row.type === "space_settings" && row.client_id.startsWith("home-photo-deleted:")) {
        granularHomePhotoDeletes.add(decodeURIComponent(
          row.client_id.slice("home-photo-deleted:".length)
        ));
        continue;
      }
      if (row.type === "home_photo") {
        const key = String(row.client_id);
        if (payload.deleted) homePhotoDeletes.add(key);
        albumRows.set(String(row.client_id), {
          ...payload,
          id: payload.id || row.client_id,
          url: payload.url || "",
          thumbUrl: payload.thumbUrl || ""
        });
        continue;
      }
      if (row.type === "home_cover") {
        next.homeCoverKey = payload.photoKey || null;
        continue;
      }
      if (row.type === "space_settings" && row.client_id !== "home-settings") continue;
      if (payload.images) {
        payload.images = payload.images.map(image => ({
          ...image,
          url: image.url || "",
          thumbUrl: image.thumbUrl || ""
        }));
      }
      if (payload.records) {
        payload.records = payload.records.map(record => ({
          ...record,
          images: (record.images || []).map(image => ({
            ...image,
            url: image.url || "",
            thumbUrl: image.thumbUrl || ""
          }))
        }));
      }

      if (row.type === "task") next.tasks.push(payload);
      if (row.type === "wish") next.wishes.push(payload);
      if (row.type === "goal") next.goals.push(payload);
      if (row.type === "expense") next.expenses.push(payload);
      if (row.type === "message") next.messages.push(payload);
      if (row.type === "memory") next.memories.push(payload);
      if (row.type === "note") next.notes.push(payload);
      if (row.type === "intimacy") next.intimacy.push(payload);
      if (row.type === "sleep") {
        payload.cloudId = row.client_id;
        next.sleepReports.push(payload);
        next.sleep = payload;
      }
      if (row.type === "space_settings") {
        next.togetherSince = payload.togetherSince || next.togetherSince;
        next.quoteMode = payload.quoteMode || "daily";
        next.customQuote = payload.customQuote || "";
        if (payload.homePhoto || payload.homePhotos?.length) {
          legacyHomePhotos.push(
            ...(payload.homePhotos || []),
            ...(payload.homePhoto ? [payload.homePhoto] : [])
          );
        }
        next.homePhoto = payload.homePhoto ? {
          ...payload.homePhoto,
          url: payload.homePhoto.url || "",
          thumbUrl: payload.homePhoto.thumbUrl || ""
        } : null;
        next.financeBudgets = payload.financeBudgets || {};
        next.futureOpenEvents = payload.futureOpenEvents || [];
        next.homeSettingsCreatorId = row.creator_id;
      }
    }
    const photosByKey = new Map();
    for (const photo of legacyHomePhotos) {
      const key = String(photo.id || photo.path || photo.url || "");
      if (key) photosByKey.set(key, photo);
    }
    for (const [key, photo] of albumRows) {
      if (photo.deleted) photosByKey.delete(key);
      else photosByKey.set(key, photo);
    }
    for (const photo of granularHomePhotos) {
      const key = String(photo.id || photo.path || photo.url || "");
      if (
        key
        && !granularHomePhotoDeletes.has(key)
        && !homePhotoDeletes.has(key)
      ) {
        photosByKey.set(key, photo);
      }
    }
    for (const key of granularHomePhotoDeletes) photosByKey.delete(key);
    for (const key of homePhotoDeletes) photosByKey.delete(key);
    next.homePhotos = [...photosByKey.values()];
    const legacyCoverKey = String(
      next.homePhoto?.id || next.homePhoto?.path || next.homePhoto?.url || ""
    );
    if (legacyCoverKey) {
      next.homePhoto = next.homePhotos.find(photo =>
        String(photo.id || photo.path || photo.url || "") === legacyCoverKey
      ) || next.homePhoto;
    }
    if (next.homeCoverKey) {
      next.homePhoto = next.homePhotos.find(photo =>
        String(photo.id || photo.path || photo.url || "") === String(next.homeCoverKey)
      ) || null;
    } else if (!next.homePhoto || albumRows.get(
      String(next.homePhoto.id || next.homePhoto.path || next.homePhoto.url || "")
    )?.deleted) {
      next.homePhoto = next.homePhotos.find(photo => photo.kind !== "video") || null;
    }
    if (!next.homePhoto) next.homePhoto = next.homePhotos.find(photo => photo.kind !== "video") || null;
    return next;
  }

  async function uploadMedia(file, visibility = "shared", thumbnailFile = null) {
    if (!client || !user || !membership) throw new Error("登录并加入情侣空间后才能上传文件");
    if (!file?.size) return null;
    const isVideo = file.type.startsWith("video/");
    const isAudio = file.type.startsWith("audio/");
    const maxSize = isVideo ? 30 * 1024 * 1024 : isAudio ? 15 * 1024 * 1024 : 8 * 1024 * 1024;
    if (file.size > maxSize) throw new Error(isVideo ? "短视频压缩后不能超过 30MB" : "文件过大，请压缩后重试");
    const base = `${membership.space_id}/${user.id}/${visibility}/${uuid()}`;
    const extension = file.type === "image/webp"
      ? "webp"
      : (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${base}.${extension}`;
    const url = await uploadFile("couple-media", path, file);
    let thumbPath = null;
    let thumbUrl = url;
    if (thumbnailFile?.size) {
      thumbPath = `${base}-thumb.webp`;
      thumbUrl = await uploadFile("couple-media", thumbPath, thumbnailFile);
    }
    return { path, url, thumbPath, thumbUrl };
  }

  window.CloudStore = {
    configured,
    init,
    refresh: bootstrap,
    status,
    signIn,
    signOut,
    updateProfile,
    createSpace,
    joinSpace,
    loadState,
    saveState,
    buildRecordRows: recordRows,
    sanitizePayload: cloudPayload,
    ensurePhotoSyncReady,
    getRecordVersions,
    readRecord,
    getSpaceVersion,
    touchSpaceVersion,
    saveRecord,
    deleteRecordVersioned,
    queueSave,
    deleteRecord,
    deleteMedia,
    saveFutureLetter,
    updateFutureLetter,
    deleteFutureLetter,
    getMediaUrl,
    getMediaUrls,
    uploadAvatarThumbnail,
    uploadMedia
  };
})();
