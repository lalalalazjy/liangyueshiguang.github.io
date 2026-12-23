const KEY = "together-dashboard-v1";
const SYNC_KEY = `${KEY}:sync-v1`;
const PENDING_KEY = `${KEY}:pending-v1`;
const MEDIA_DB = `${KEY}:media-v1`;
const MEDIA_STORE = "pending-media";
const DISPLAY_MEDIA_CACHE = `${KEY}:display-media-v1`;
const EMPTY_IMAGE = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
const AUTO_SYNC_INTERVAL = 10 * 60 * 1000;
const WISH_DEFAULT_COVERS = [
  "./assets/images/hero-writing.jpg",
  "./assets/images/home-photo.jpg",
  "./assets/images/message-photo.jpg",
  "./assets/images/wish-album.jpg",
  "./assets/images/wish-concert.jpg",
  "./assets/images/wish-default.jpg",
  "./assets/images/wish-dinner.jpg",
  "./assets/images/wish-sea.jpg",
  "./assets/images/wish-snow.jpg"
];
const clone = value => JSON.parse(JSON.stringify(value));
const id = () => Math.random().toString(36).slice(2, 10);
const uuid = () => (
  window.crypto?.randomUUID
    ? window.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`
);
function formValues(form){
  const values={};
  new FormData(form).forEach((value,key)=>{values[key]=value});
  return values;
}
const localDateString = date => {
  const year=date.getFullYear();
  const month=String(date.getMonth()+1).padStart(2,"0");
  const day=String(date.getDate()).padStart(2,"0");
  return `${year}-${month}-${day}`;
};
const today = () => localDateString(new Date());
function startOfWeek(date){
  const value=new Date(date);
  value.setHours(0,0,0,0);
  value.setDate(value.getDate()-((value.getDay()+6)%7));
  return value;
}
function addDays(date,amount){
  const value=new Date(date);
  value.setDate(value.getDate()+amount);
  return value;
}
function dateFromLocal(value){
  const [year,month,day]=String(value).slice(0,10).split("-").map(Number);
  return new Date(year,month-1,day);
}
function timestamp(){
  return new Date().toISOString();
}
function dateTimeLabel(value){
  return fullDateTimeLabel(value);
}
function fullDateTimeLabel(value){
  if(!value)return "";
  const date=new Date(value);
  if(Number.isNaN(date.getTime()))return String(value);
  const part=value=>String(value).padStart(2,"0");
  return `${date.getFullYear()}-${part(date.getMonth()+1)}-${part(date.getDate())} ${part(date.getHours())}:${part(date.getMinutes())}`;
}
function currentOwnerKey(){
  return cloudStatus.membership?.member_key||"a";
}
function randomWishDefaultCover(){
  return WISH_DEFAULT_COVERS[Math.floor(Math.random()*WISH_DEFAULT_COVERS.length)];
}

const demo = {
  togetherSince: "2023-12-21",
  quoteMode: "daily",
  customQuote: "认真计划，也认真浪费时间。",
  homeSettingsCreatorId: null,
  homePhoto: {
    url: "./assets/images/home-photo.jpg",
    title: "十月的最后一个周末",
    caption: "杭州",
    date: "2026-10-31"
  },
  homePhotos: [],
  financeBudgets: {"2026-11":5000},
  healthVisibility: "summary",
  selectedWish: "w2",
  tasks: [
    {id:"t1",title:"预约周末的摄影棚",date:"2026-11-02",owner:"shared",type:"周计划",priority:"高",done:false},
    {id:"t2",title:"读完《悉达多》第三章",date:"2026-11-02",owner:"a",type:"个人计划",priority:"中",done:false},
    {id:"t3",title:"整理十月旅行照片",date:"2026-11-03",owner:"b",type:"共同计划",priority:"低",done:false},
    {id:"t4",title:"一起去超市采购",date:"2026-11-04",owner:"shared",type:"周计划",priority:"中",done:true},
    {id:"t5",title:"周日力量训练",date:"2026-11-08",owner:"a",type:"健身",priority:"中",done:false}
  ],
  wishes: [
    {id:"w1",title:"一起看冬天的第一场雪",owner:"a",date:"2026-12-15",budget:300,group:"ready",status:"刚刚许下",cover:"./assets/images/wish-snow.jpg"},
    {id:"w2",title:"去海边拍一组日落照片",owner:"shared",date:"2027-05-01",budget:2800,group:"arrange",status:"商量中",cover:"./assets/images/wish-sea.jpg"},
    {id:"w3",title:"一起做一顿完整的西餐",owner:"b",date:"2026-11-21",budget:260,group:"ready",status:"已列入计划",cover:"./assets/images/wish-dinner.jpg"},
    {id:"w4",title:"看一场喜欢很久的乐队演出",owner:"shared",date:"2027-03-01",budget:1600,group:"arrange",status:"商量中",cover:"./assets/images/wish-concert.jpg"},
    {id:"w5",title:"拥有一本共同生活摄影集",owner:"shared",date:"2027-12-31",budget:600,group:"long",status:"长期愿望",cover:"./assets/images/wish-album.jpg"}
  ],
  goals: [
    {id:"g1",title:"一起读完 12 本书",category:"阅读",unit:"本",target:12,current:7,start:"2026-01-01",end:"2026-12-31",tone:"green",records:[{date:"2026-10-28",amount:1,note:"读完《悉达多》"}]},
    {id:"g2",title:"记录 24 次认真运动",category:"健身",unit:"次",target:24,current:16,start:"2026-02-01",end:"2026-12-31",tone:"coralbar",records:[{date:"2026-10-30",amount:1,note:"晚间力量训练 45 分钟"}]},
    {id:"g3",title:"完成 10 组主题摄影",category:"摄影",unit:"组",target:10,current:6,start:"2026-03-01",end:"2026-11-30",tone:"bluebar",records:[{date:"2026-10-19",amount:1,note:"秋日公园人像"}]},
    {id:"g4",title:"一起看 6 场现场演出",category:"演出",unit:"场",target:6,current:4,start:"2026-01-01",end:"2026-12-31",tone:"goldbar",records:[{date:"2026-09-17",amount:1,note:"城市音乐节"}]}
  ],
  expenses: [
    {id:"e1",amount:168,date:"2026-11-01",category:"餐饮",scope:"共同支出",payment:"微信",owner:"a",note:"周末晚餐"},
    {id:"e2",amount:280,date:"2026-11-01",category:"购物",scope:"个人支出",payment:"支付宝",owner:"b",note:"运动装备"},
    {id:"e3",amount:96,date:"2026-11-02",category:"娱乐",scope:"共同支出",payment:"微信",owner:"b",note:"电影票"}
  ],
  messages: [
    {id:"m1",author:"b",createdAt:"2026-11-01T22:18:00+08:00",date:"11-01 22:18",text:"十一月也请继续一起认真生活。周末去吃那家收藏很久的小店吧。",pinned:true,likes:3,replies:[{id:"r1",author:"a",createdAt:"2026-11-01T22:24:00+08:00",date:"11-01 22:24",text:"好，周六留给我们。"}]},
    {id:"m2",author:"a",createdAt:"2026-10-28T09:20:00+08:00",date:"10-28 09:20",text:"照片洗出来了，比想象中更好看。谢谢你愿意陪我慢慢记录这些普通的日子。",pinned:false,likes:5,replies:[],image:"./assets/images/message-photo.jpg"}
  ],
  memories: [],
  notes: [],
  futureLetters: [],
  futureOpenEvents: [],
  intimacy: [],
  sleep:{month:"2026-10",bedtime:"23:48",wake:"07:36",duration:7.3,nap:0.4,quality:"良好",energy:"整体稳定，月底稍有疲惫。",note:"月底工作较忙，有三天睡得偏晚。",next:"尽量在 23:30 前放下手机。"},
  sleepReports:[]
};

function loadSyncMeta(){
  try{
    return {
      dirty:false,
      remoteChanged:false,
      pendingDeletes:[],
      pendingMediaDeletes:[],
      localRevision:0,
      syncedRevision:0,
      recordHashes:{},
      recordVersions:{},
      spaceVersion:"",
      conflicts:[],
      lastSyncedAt:"",
      ...JSON.parse(localStorage.getItem(SYNC_KEY)||"{}")
    };
  }catch{
    return {
      dirty:false,
      remoteChanged:false,
      pendingDeletes:[],
      pendingMediaDeletes:[],
      localRevision:0,
      syncedRevision:0,
      recordHashes:{},
      recordVersions:{},
      spaceVersion:"",
      conflicts:[],
      lastSyncedAt:""
    };
  }
}
let syncMeta=loadSyncMeta();
let syncInProgress=false;
let syncConflictChoice=null;
let ignoreRemoteUntil=0;
let cloudPullSequence=0;
let localSaveTimer=null;
const ALBUM_BATCH_SIZE=21;
let albumVisibleCount=ALBUM_BATCH_SIZE;
const HOME_ACTIVITY_BATCH_SIZE=30;
let homeActivityVisibleCount=HOME_ACTIVITY_BATCH_SIZE;
let homeActivityLoading=false;
const displayMediaUrls=new Map();
let state = load();
const initialRoute = new URLSearchParams(location.search).get("view");
let route = ["home","plans","wishes","growth","memories","notes","health","finance","messages","more"].includes(initialRoute)
  ? initialRoute
  : "home";
let planView = "week";
let planFilter = "all";
let planWeekStart = startOfWeek(new Date());
let planMonth = today().slice(0,7);
let planYear = new Date().getFullYear();
let ganttYear = new Date().getFullYear();
let wishFilter = "all";
let goalFilter = "all";
let messageFilter = "all";
let messageView = "messages";
let memoryYear = "all";
let memoryMonth = "all";
let memoryPlace = "all";
let memoryType = "all";
let noteSearch = "";
let albumYear = "all";
let financeMonth = today().slice(0,7);
let financeAnnual = false;
let financeOwner = "all";
let intimacyMonth = today().slice(0,7);
let healthMonth = today().slice(0,7);
let healthOwner = "a";
let animateHeartDate = "";
let toastTimer;
const cloudConfigured=Boolean(
  window.APP_CONFIG?.supabaseUrl
  && window.APP_CONFIG?.supabasePublishableKey
  && !window.APP_CONFIG.supabaseUrl.includes("你的")
);
let cloudStatus = { configured:cloudConfigured, signedIn:false, ready:false };
const preparedFiles = new WeakMap();
const submitLocks = new WeakMap();

function lockSubmitButton(button){
  if(!button)return ()=>{};
  submitLocks.set(button,(submitLocks.get(button)||0)+1);
  button.disabled=true;
  return ()=>{
    const remaining=submitLocks.get(button)-1;
    if(remaining){
      submitLocks.set(button,remaining);
    }else{
      submitLocks.delete(button);
      button.disabled=false;
    }
  };
}
const avatarThumbnailBackfills=new Set();
let activeIntimacyId = "";
let activeLetterId = "";
let activeNoteId = "";
let activeHomePhotoKey = "";
let activeNoteAttachments = [];
let noteInitialSnapshot = "";
let activeMemoryMedia = [];
let activeFormMedia = [];
let noteSelectionRange = null;
let noteComposing = false;
let noteCaretFrame = 0;
let noteCaretBeforeInput = null;
let noteCaretSettleTimer = 0;
let noteToolbarHome = null;
let notePageScrollY = 0;
let notePageHeight = 0;
let notePageWidth = 0;
let noteTouchY = 0;
let noteViewportMetaContent = "";
let accountPageScrollY = 0;
let activeAudioRecorder = null;
let noteAudioBusy = false;
let noteEditSession = 0;

const meta = {
  home:["我们的生活总览",""],
  plans:["计划清单","安排时间，也给生活留一点空白"],
  wishes:["愿望墙","先把想做的事情记下来"],
  growth:["共同成长","看见每一次小小的推进"],
  memories:["生活回忆","把平常日子写成我们的故事"],
  notes:["共享笔记","把灵感、做法和清单随手记下"],
  health:["健康与作息","按月回顾，不把生活变成考试"],
  finance:["生活记账","知道钱花去了哪里，也保留各自空间"],
  messages:["留言与信箱","把想说的话留在这里"],
  more:["更多功能","健康、记账、留言和设置"]
};

const localDemoImages = {
  "photo-1483664852095-d6cc6870702d":"./assets/images/wish-snow.jpg",
  "photo-1507525428034-b723cf961d3e":"./assets/images/wish-sea.jpg",
  "photo-1498837167922-ddd27525d352":"./assets/images/wish-dinner.jpg",
  "photo-1501386761578-eac5c94b800a":"./assets/images/wish-concert.jpg",
  "photo-1499750310107-5fef28a66643":"./assets/images/wish-album.jpg",
  "photo-1527529482837-4698179dc6ce":"./assets/images/message-photo.jpg",
  "photo-1529156069898-49953e39b3ac":"./assets/images/wish-default.jpg"
};
function localizeDemoImage(url=""){
  if(!String(url).includes("images.unsplash.com"))return url;
  const match=Object.entries(localDemoImages).find(([id])=>String(url).includes(id));
  return match?.[1]||"./assets/images/wish-default.jpg";
}
function normalizeStateImages(value){
  value.tasks=(value.tasks||[]).map(item=>({
    ...item,
    type:item.type==="月计划"?"月计划":"日计划",
    createdAt:item.createdAt||`${item.date||today()}T09:00:00+08:00`,
    completedAt:item.done?(item.completedAt||`${item.date||today()}T18:00:00+08:00`):null
  }));
  value.wishes=(value.wishes||[]).map((item,index)=>{
    const plannedTask=(value.tasks||[]).find(task=>
      task.sourceWishId===item.id
      ||(item.status==="已列入计划"&&task.title===item.title)
    );
    return {
      ...item,
      createdAt:item.createdAt||`${item.date||today()}T09:00:00+08:00`,
      plannedAt:item.plannedAt||plannedTask?.createdAt||null,
      plannedTaskId:item.plannedTaskId||plannedTask?.id||null,
      sortOrder:Number.isFinite(Number(item.sortOrder))
        ?Number(item.sortOrder)
        :(new Date(item.createdAt||`${item.date||today()}T09:00:00+08:00`).getTime()||index),
      cover:localizeDemoImage(item.cover)
    };
  });
  value.goals=(value.goals||[]).map(goal=>{
    const normalized={
      ...goal,
      owner:goal.owner||"shared",
      customCategory:goal.customCategory||"",
      tone:goal.category==="健身"
        ?"coralbar"
        :goal.category==="摄影"
          ?"bluebar"
          :goal.category==="演出"
            ?"goldbar"
            :"green",
      records:(goal.records||[]).map(record=>({
        ...record,
        id:record.id||id(),
        images:record.images||[],
        createdAt:record.createdAt||`${record.date}T12:00:00+08:00`
      })),
      dueActivities:Array.isArray(goal.dueActivities)?goal.dueActivities:[]
    };
    if(normalized.owner==="shared"){
      const legacyProgress=Math.max(0,Number(normalized.current||0));
      normalized.memberProgress={
        a:Math.max(0,Number(normalized.memberProgress?.a??legacyProgress)),
        b:Math.max(0,Number(normalized.memberProgress?.b??legacyProgress))
      };
      normalized.current=Math.min(normalized.memberProgress.a,normalized.memberProgress.b);
    }
    return normalized;
  });
  value.messages=(value.messages||[]).map(item=>({
    ...item,
    createdAt:item.createdAt||`2026-${String(item.date||"01-01 00:00").replace(" ","T")}:00+08:00`,
    image:localizeDemoImage(item.image),
    images:item.images||(
      item.image?[{
        path:item.imagePath||null,
        url:localizeDemoImage(item.image),
        thumbUrl:localizeDemoImage(item.thumb||item.image)
      }]:[]
    )
  }));
  value.memories=(value.memories||[]).map(item=>({
    ...item,
    media:(item.media||[]).map(media=>({...media,kind:media.kind||"image"}))
  }));
  value.notes=(value.notes||[]).map(item=>({
    ...item,
    tags:Array.isArray(item.tags)?item.tags:[],
    attachments:(item.attachments||[]).map(media=>({
      ...media,
      kind:isVisualMedia(media)
        ?"image"
        :(media.kind||"file")
    }))
  }));
  value.expenses=(value.expenses||[]).map(item=>({
    ...item,
    visibility:"shared",
    category:item.category==="礼物"?"爱好":item.category,
    month:item.month||String(item.date||today()).slice(0,7)
  }));
  value.futureLetters=value.futureLetters||[];
  value.futureOpenEvents=value.futureOpenEvents||[];
  value.financeBudgets=value.financeBudgets||{};
  value.homePhoto=value.homePhoto||clone(demo.homePhoto);
  value.homePhotos=value.homePhotos||[];
  value.homePhoto.kind=value.homePhoto.kind||"image";
  value.homePhotos=value.homePhotos.map(item=>({...item,kind:item.kind||"image"}));
  value.homePhoto.id=value.homePhoto.id||`photo-${value.homePhoto.date||"current"}`;
  if(value.homePhoto?.url&&!value.homePhotos.some(item=>item.id===value.homePhoto.id||item.path&&item.path===value.homePhoto.path)){
    value.homePhotos.unshift({...value.homePhoto});
  }
  const localThumbGroups=new Map();
  for(const photo of [value.homePhoto,...value.homePhotos].filter(Boolean)){
    if(!photo.localThumbUrl)continue;
    const group=localThumbGroups.get(photo.localThumbUrl)||[];
    group.push(photo);
    localThumbGroups.set(photo.localThumbUrl,group);
  }
  for(const photos of localThumbGroups.values()){
    const sources=new Set(photos.map(photo=>photo.path||photo.url||photo.id).filter(Boolean));
    if(sources.size>1)photos.forEach(photo=>delete photo.localThumbUrl);
  }
  value.intimacy=(value.intimacy||[]).map(item=>({
    ...item,
    type:item.type||"heart",
    media:(item.media||[]).map(media=>({...media,kind:media.kind||"image"}))
  }));
  value.sleep=value.sleep||{};
  if(value.sleep.quality==="等待云端同步")value.sleep.quality="";
  if(value.sleep.note==="私人健康数据未缓存在此设备。")value.sleep.note="";
  value.sleepReports=(value.sleepReports||[]).map(report=>{
    const normalized={
      ...report,
      owner:report.owner||(["a","b"].includes(report.createdBy)?report.createdBy:"a"),
      visibility:"shared"
    };
    if(normalized.quality==="等待云端同步")normalized.quality="";
    if(normalized.note==="私人健康数据未缓存在此设备。")normalized.note="";
    return normalized;
  });
  if(value.sleep.month&&!value.sleepReports.some(report=>report.month===value.sleep.month)){
    value.sleepReports.push({...value.sleep,owner:value.sleep.owner||"a",visibility:"shared"});
  }
  return value;
}
function isVisualMedia(media){
  if(!media)return false;
  if(media.kind==="image")return true;
  if(media.kind==="video"||media.kind==="audio")return false;
  const mime=String(media.mime||media.type||"").toLowerCase();
  const name=String(media.name||media.path||media.url||"").toLowerCase();
  return mime.startsWith("image/")||/\.(avif|gif|jpe?g|png|webp)$/i.test(name);
}
function load(){
  try{
    const source=syncMeta.dirty
      ?localStorage.getItem(PENDING_KEY)||localStorage.getItem(KEY)
      :localStorage.getItem(KEY);
    return normalizeStateImages({...clone(demo),...JSON.parse(source)});
  }catch{return clone(demo)}
}
function freshCloudState(togetherSince){
  return {
    togetherSince:togetherSince||today(),
    quoteMode:"daily",
    customQuote:"",
    homeSettingsCreatorId:null,
    homePhoto:clone(demo.homePhoto),
    homePhotos:[],
    financeBudgets:{},
    healthVisibility:"summary",
    selectedWish:null,
    tasks:[],
    wishes:[],
    goals:[],
    expenses:[],
    messages:[],
    memories:[],
    notes:[],
    futureLetters:[],
    futureOpenEvents:[],
    intimacy:[],
    sleepReports:[],
    sleep:{
      month:today().slice(0,7),
      owner:"a",
      visibility:"shared",
      bedtime:"23:30",
      wake:"07:30",
      duration:8,
      nap:0,
      quality:"良好",
      energy:"",
      note:"",
      next:""
    }
  };
}
function persistSyncMeta(){
  localStorage.setItem(SYNC_KEY,JSON.stringify(syncMeta));
}
function updateSyncMeta(patch={}){
  syncMeta={...syncMeta,...patch};
  persistSyncMeta();
  syncSpaceStatus();
}
function compactLocalState(value){
  return JSON.parse(JSON.stringify(value,function(key,item){
    if(key==="localThumbUrl"||key==="previewUrl")return undefined;
    if((key==="url"&&this?.path&&!this?.pendingUpload)
      ||(key==="thumbUrl"&&(this?.thumbPath||this?.path)&&!this?.pendingUpload)
      ||(key==="cover"&&this?.coverPath&&!this?.coverPendingUpload)
      ||(key==="thumb"&&(this?.thumbPath||this?.coverPath)&&!this?.coverPendingUpload))return undefined;
    if(typeof item==="string"&&(item.startsWith("data:")||item.startsWith("blob:"))){
      const pending=this?.pendingUpload||this?.coverPendingUpload||this?.offlineId||this?.coverOfflineId;
      if(pending)return "";
    }
    return item;
  }));
}
function stableSerialize(value){
  if(Array.isArray(value))return `[${value.map(stableSerialize).join(",")}]`;
  if(value&&typeof value==="object"){
    return `{${Object.keys(value).sort().map(key=>`${JSON.stringify(key)}:${stableSerialize(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}
function rowKey(row){
  return `${row.type}:${row.client_id}`;
}
function rowHash(row){
  return stableSerialize({
    visibility:row.visibility||"shared",
    payload:window.CloudStore?.sanitizePayload
      ?window.CloudStore.sanitizePayload(row.payload||{})
      :row.payload||{}
  });
}
async function upgradeV67SyncBaseline(){
  if(syncMeta.photoSchemaVersion===67)return;
  const hashes={...syncMeta.recordHashes};
  for(const [key,hash] of Object.entries(hashes)){
    try{hashes[key]=rowHash(JSON.parse(hash))}catch{}
  }
  const prior=hashes["space_settings:home-settings"];
  if(prior){
    const settings=JSON.parse(prior).payload;
    const baselineRows=window.CloudStore.buildRecordRows({
      ...state,
      homePhotos:settings.homePhotos||[],
      homePhoto:settings.homePhoto||null,
      quoteMode:settings.quoteMode,
      customQuote:settings.customQuote,
      togetherSince:settings.togetherSince,
      financeBudgets:settings.financeBudgets,
      futureOpenEvents:settings.futureOpenEvents
    }).filter(row=>["home_photo","home_cover","space_settings"].includes(row.type));
    for(const row of baselineRows)hashes[rowKey(row)]=rowHash(row);
    const remote=await window.CloudStore.loadState();
    const remoteRows=window.CloudStore.buildRecordRows(remote||{});
    const currentPhotoIds=new Set(window.CloudStore.buildRecordRows(state)
      .filter(row=>row.type==="home_photo").map(row=>row.client_id));
    const remotePhotoRows=remoteRows.filter(row=>row.type==="home_photo");
    const canQueuePhotoDeletes=currentPhotoIds.size>=remotePhotoRows.length;
    if(canQueuePhotoDeletes){
      for(const row of baselineRows){
        if(row.type==="home_photo"&&!currentPhotoIds.has(row.client_id)){
          queueCloudDelete("home_photo",row.client_id);
        }
      }
    }
    for(const row of remoteRows){
      const key=rowKey(row);
      if(["home_photo","home_cover"].includes(row.type)&&hashes[key]===rowHash(row)){
        syncMeta.recordVersions[key]=remote.__recordVersions?.[key];
      }
    }
  }
  syncMeta.recordHashes=hashes;
  syncMeta.photoSchemaVersion=67;
  persistSyncMeta();
}
function currentCloudRows(){
  return window.CloudStore?.buildRecordRows
    ?window.CloudStore.buildRecordRows(state)
    :[];
}
function setSyncBaseline(versions={},spaceVersion=""){
  const hashes={};
  for(const row of currentCloudRows())hashes[rowKey(row)]=rowHash(row);
  syncMeta.recordHashes=hashes;
  syncMeta.recordVersions={...versions};
  syncMeta.spaceVersion=spaceVersion||syncMeta.spaceVersion||"";
  syncMeta.conflicts=[];
}
async function ensureSyncBaseline(){
  if(Object.keys(syncMeta.recordHashes||{}).length||!window.CloudStore?.status().ready)return;
  const remote=await window.CloudStore.loadState();
  if(!remote)return;
  const versions=remote.__recordVersions||{};
  const spaceVersion=remote.__spaceVersion||"";
  delete remote.__recordVersions;
  delete remote.__spaceVersion;
  const remoteState=state;
  state=normalizeStateImages({...freshCloudState(remote.togetherSince),...remote});
  const hashes={};
  for(const row of currentCloudRows())hashes[rowKey(row)]=rowHash(row);
  state=remoteState;
  syncMeta.recordHashes=hashes;
  syncMeta.recordVersions={...versions};
  syncMeta.spaceVersion=spaceVersion;
  persistSyncMeta();
}
function storeLocalState(markDirty=false){
  const pendingSnapshot=compactLocalState(state);
  let snapshot=pendingSnapshot;
  if(window.CloudStore?.status().ready&&window.APP_CONFIG?.cachePrivateData!==true){
    snapshot=clone(pendingSnapshot);
    const isPrivate=item=>item.visibility==="private";
    snapshot.tasks=snapshot.tasks.filter(item=>!isPrivate(item));
    snapshot.wishes=snapshot.wishes.filter(item=>!isPrivate(item));
    snapshot.goals=snapshot.goals.filter(item=>!isPrivate(item));
    snapshot.messages=snapshot.messages.filter(item=>!isPrivate(item));
    snapshot.futureLetters=snapshot.futureLetters.filter(item=>!isPrivate(item)).map(item=>({
      ...item,
      text:item.openDate<=today()&&item.text?item.text:null
    }));
    snapshot.expenses=snapshot.expenses.filter(item=>!isPrivate(item));
    snapshot.intimacy=[];
    snapshot.sleepReports=snapshot.sleepReports.filter(item=>!isPrivate(item));
    const cachedSleep=snapshot.sleepReports.find(item=>
      item.month===snapshot.sleep?.month&&item.owner===snapshot.sleep?.owner
    )||snapshot.sleepReports[0]||null;
    snapshot.sleep=cachedSleep?{...cachedSleep}:{
      month:"",
      owner:"a",
      visibility:"shared",
      bedtime:"--:--",
      wake:"--:--",
      duration:0,
      nap:0,
      quality:"",
      note:"",
      next:""
    };
  }
  const pending=Boolean(markDirty||syncMeta.dirty);
  if(pending){
    localStorage.removeItem(KEY);
    localStorage.setItem(PENDING_KEY,JSON.stringify(pendingSnapshot));
  }else{
    localStorage.removeItem(PENDING_KEY);
    localStorage.setItem(KEY,JSON.stringify(snapshot));
  }
  if(markDirty){
    syncMeta.dirty=true;
    syncMeta.lastLocalChangeAt=timestamp();
    persistSyncMeta();
    syncSpaceStatus();
  }
}
function flushLocalState(){
  if(localSaveTimer){
    clearTimeout(localSaveTimer);
    localSaveTimer=null;
  }
  storeLocalState(false);
}
function scheduleLocalState(){
  if(localSaveTimer)clearTimeout(localSaveTimer);
  localSaveTimer=setTimeout(()=>{
    localSaveTimer=null;
    try{storeLocalState(false)}catch(error){
      console.error("Local save failed",error);
      toast("本地保存空间不足，请立即点击同步");
    }
  },80);
}
function save(message=""){
  syncMeta.dirty=true;
  syncMeta.localRevision=Number(syncMeta.localRevision||0)+1;
  syncMeta.lastLocalChangeAt=timestamp();
  persistSyncMeta();
  syncSpaceStatus();
  scheduleLocalState();
  if(message)toast(message);
}
async function persistNow(message=""){
  save(message);
}
function queueCloudDelete(type,clientId,mediaPaths=[]){
  if(clientId&&!syncMeta.pendingDeletes.some(item=>item.type===type&&item.clientId===clientId)){
    syncMeta.pendingDeletes.push({type,clientId});
  }
  for(const path of mediaPaths.filter(Boolean)){
    if(!syncMeta.pendingMediaDeletes.includes(path))syncMeta.pendingMediaDeletes.push(path);
  }
  persistSyncMeta();
}
function icons(){window.lucide?.createIcons({attrs:{"stroke-width":1.8}})}
function owner(o){return o==="a"?"月":o==="b"?"亮":"共同"}
function ownerCls(o){return o==="a"?"a":o==="b"?"b":"shared"}
function memberProfile(ownerKey){
  return cloudStatus.memberProfiles?.[ownerKey]
    ||(ownerKey===currentOwnerKey()?cloudStatus.profile:null)
    ||null;
}
function memberAvatar(ownerKey,className="avatar",label=""){
  const profile=memberProfile(ownerKey);
  const avatarUrl=profile?.avatar_url||"";
  const avatarThumbUrl=profile?.avatar_thumb_url||avatarUrl;
  const canBackfill=Boolean(
    profile?.avatar_path
    &&profile?.id
    &&profile.id===cloudStatus.profile?.id
  );
  const accessibleLabel=label||`查看${owner(ownerKey)}的头像`;
  if(avatarUrl){
    return `<button type="button" class="${className} avatar-photo" data-lightbox="${escapeHtml(avatarUrl)}" aria-label="${escapeHtml(accessibleLabel)}"><img src="${escapeHtml(avatarThumbUrl)}" data-avatar-fallback="${escapeHtml(avatarUrl)}"${canBackfill?` data-avatar-path="${escapeHtml(profile.avatar_path)}"`:""} alt="${escapeHtml(owner(ownerKey))}的头像" loading="lazy" decoding="async"></button>`;
  }
  return `<span class="${className} ${ownerCls(ownerKey)}">${owner(ownerKey)}</span>`;
}
function goalCategoryLabel(goal){
  return goal?.category==="自定义"?(goal.customCategory?.trim()||"未命名栏目"):(goal?.category||"目标");
}
function blankSleepReport(month=healthMonth){
  return {month,owner:healthOwner,bedtime:"",wake:"",duration:"",nap:"",quality:"",energy:"",note:"",next:""};
}
function sleepReportFor(month,ownerKey=healthOwner){
  return (state.sleepReports||[]).find(report=>report.month===month&&(report.owner||"a")===ownerKey)
    ||(state.sleep?.month===month&&(state.sleep.owner||"a")===ownerKey?state.sleep:null);
}
function sortPlans(items){
  return items.slice().sort((a,b)=>Number(a.done)-Number(b.done)||(a.date||"").localeCompare(b.date||"")||(a.createdAt||"").localeCompare(b.createdAt||""));
}
function money(n){return new Intl.NumberFormat("zh-CN",{style:"currency",currency:"CNY",maximumFractionDigits:0}).format(n)}
function monthLabel(value){
  const match=String(value||"").match(/^(\d{4})-(\d{2})$/);
  return match?`${match[1]}年${Number(match[2])}月`:value||"未填写月份";
}
function todayHeading(){
  const date=new Date();
  const week=["周日","周一","周二","周三","周四","周五","周六"][date.getDay()];
  return `${date.getFullYear()}年${date.getMonth()+1}月${date.getDate()}日 · ${week}`;
}
function percent(g){return Math.min(100,Math.round(Number(g.current||0)/Math.max(1,Number(g.target||0))*100))}
function goalMemberProgress(goal){
  const fallback=Math.max(0,Number(goal.current||0));
  return {
    a:Math.max(0,Number(goal.memberProgress?.a??fallback)),
    b:Math.max(0,Number(goal.memberProgress?.b??fallback))
  };
}
function goalMemberPercent(goal,key){
  return Math.min(100,Math.round(goalMemberProgress(goal)[key]/Math.max(1,Number(goal.target||0))*100));
}
function goalMemberStatus(goal){
  const progress=goalMemberProgress(goal);
  const target=Math.max(0,Number(goal.target||0));
  const aDone=progress.a>=target;
  const bDone=progress.b>=target;
  if(aDone&&bDone)return "两个人都完成了";
  if(aDone)return "月已完成 · 等亮";
  if(bDone)return "亮已完成 · 等月";
  return "一起向目标靠近";
}
function progressParticipant(goal,participant){
  if(goal.owner!=="shared")return goal.owner;
  return ["shared","a","b"].includes(participant)?participant:"shared";
}
function applyGoalProgress(goal,participant,amount){
  const delta=Number(amount||0);
  if(goal.owner!=="shared"){
    goal.current=Math.max(0,Number(goal.current||0)+delta);
    return;
  }
  const progress=goalMemberProgress(goal);
  const selected=progressParticipant(goal,participant);
  if(selected==="shared"){
    progress.a=Math.max(0,progress.a+delta);
    progress.b=Math.max(0,progress.b+delta);
  }else{
    progress[selected]=Math.max(0,progress[selected]+delta);
  }
  goal.memberProgress=progress;
  goal.current=Math.min(progress.a,progress.b);
}
function duoProgressTrack(goal,context="home"){
  const progress=goalMemberProgress(goal);
  const unit=escapeHtml(goal.unit);
  const line=(key,icon)=>`<div class="duo-progress-line ${key}">
    <span class="duo-person"><svg data-lucide="${icon}"></svg>${owner(key)}</span>
    <div class="duo-track" style="--p:${goalMemberPercent(goal,key)}%">
      <span class="duo-fill"></span><i class="duo-marker"><svg data-lucide="${icon}"></svg></i>
    </div>
    <b>${progress[key]}/${goal.target}<small>${unit}</small></b>
  </div>`;
  return `<div class="duo-progress ${context} ${goalTone(goal)}">${line("a","moon")}${line("b","star")}</div>`;
}
function goalOwnerIcon(goal){
  return goal.owner==="a"?"moon":"star";
}
function singleGoalStatus(goal){
  return Number(goal.current||0)>=Number(goal.target||0)
    ?`${owner(goal.owner)}完成了`
    :`${owner(goal.owner)}在向目标靠近`;
}
function singleProgressTrack(goal,context="detail"){
  const icon=goalOwnerIcon(goal);
  return `<div class="single-progress ${context} ${goal.owner}">
    <div class="duo-track" style="--p:${percent(goal)}%">
      <span class="duo-fill"></span><i class="duo-marker"><svg data-lucide="${icon}"></svg></i>
    </div>
  </div>`;
}
function singleDetailProgressTrack(goal){
  const icon=goalOwnerIcon(goal);
  return `<div class="duo-progress detail single-detail-progress">
    <div class="duo-progress-line ${goal.owner}">
      <span class="duo-person"><svg data-lucide="${icon}"></svg>${owner(goal.owner)}</span>
      <div class="duo-track" style="--p:${percent(goal)}%">
        <span class="duo-fill"></span><i class="duo-marker"><svg data-lucide="${icon}"></svg></i>
      </div>
      <b>${goal.current}/${goal.target}<small>${escapeHtml(goal.unit)}</small></b>
    </div>
  </div>`;
}
function days(){return Math.floor((Date.now()-new Date(state.togetherSince+"T00:00:00"))/86400000)+1}
function catIcon(c){return {阅读:"book-open",健身:"dumbbell",摄影:"camera",演出:"ticket"}[c]||"target"}
function goalTone(goal){
  return "goldbar";
}
const dailyQuotes=[
  "认真计划，也认真浪费时间。",
  "把普通的日子，过成两个人的收藏。",
  "慢一点没关系，我们在一起向前。",
  "今天也给彼此留一点温柔和空白。",
  "生活不用完美，记得一起参与。",
  "愿我们的计划里有目标，也有晚风。",
  "一起完成小事，就是生活的大事。",
  "把想去的地方，慢慢变成走过的路。",
  "认真生活，也认真听对方说话。",
  "每一次坚持，都在靠近想要的生活。",
  "日子向前走，我们把故事留下来。",
  "愿今天有进展，也有值得回味的瞬间。"
];
function homeQuote(){
  if(state.quoteMode==="manual"&&state.customQuote?.trim())return state.customQuote.trim();
  const [year,month,day]=today().split("-").map(Number);
  const dayNumber=Math.floor(Date.UTC(year,month-1,day)/86400000);
  return dailyQuotes[dayNumber%dailyQuotes.length];
}
function escapeHtml(value=""){
  return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function toast(text){const el=document.querySelector("#toast");el.textContent=text;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400)}
function authErrorMessage(error){
  const code=String(error?.code||"");
  const message=String(error?.message||error||"操作失败");
  if(code==="over_email_send_rate_limit"||message.toLowerCase().includes("email rate limit")){
    return "账号服务暂时限制了请求频率，请稍后再试。";
  }
  if(code==="user_already_exists"||message.toLowerCase().includes("already registered")){
    return "这个用户名已经创建过，请直接登录。";
  }
  if(code==="over_request_rate_limit"||message.toLowerCase().includes("too many requests")){
    return "尝试次数过多，请等待几分钟后重试。";
  }
  if(message.includes("already belongs to a couple space")){
    return "这个账号已经有情侣空间。请点击“重新读取已有空间”；若仍未显示，请运行数据库修复脚本。";
  }
  if(message.includes("Invalid invite code")){
    return "邀请码不正确，请检查后重新输入。";
  }
  if(message.includes("already has two members")){
    return "这个情侣空间已经有两名成员，不能再加入。";
  }
  return message;
}
function fileAsDataUrl(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(file);
  });
}
function openMediaDb(){
  return new Promise((resolve,reject)=>{
    if(!window.indexedDB)return reject(new Error("当前浏览器不支持离线图片暂存"));
    const request=indexedDB.open(MEDIA_DB,1);
    request.onupgradeneeded=()=>request.result.createObjectStore(MEDIA_STORE);
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
async function mediaDbAction(mode,key,value){
  const db=await openMediaDb();
  try{
    return await new Promise((resolve,reject)=>{
      const transaction=db.transaction(MEDIA_STORE,mode);
      const store=transaction.objectStore(MEDIA_STORE);
      const request=value===undefined
        ?(mode==="readwrite"?store.delete(key):store.get(key))
        :store.put(value,key);
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
  }finally{
    db.close();
  }
}
const readPendingMedia=key=>mediaDbAction("readonly",key);
const deletePendingMedia=key=>mediaDbAction("readwrite",key);
async function keepPendingMedia(prepared){
  const key=`media-${uuid()}`;
  await mediaDbAction("readwrite",key,{
    file:prepared.file,
    thumbnailFile:prepared.thumbnailFile,
    savedAt:timestamp()
  });
  return key;
}
async function hydratePendingImage(ref,offlineId,urlKey="url",thumbKey="thumbUrl"){
  if(!ref||!offlineId||ref.localThumbUrl)return false;
  try{
    const pending=await readPendingMedia(offlineId);
    if(!pending?.file)return false;
    const localFileUrl=URL.createObjectURL(pending.file);
    const localThumbUrl=pending.thumbnailFile?URL.createObjectURL(pending.thumbnailFile):"";
    ref.localThumbUrl=localThumbUrl;
    if(!ref[thumbKey]&&localThumbUrl)ref[thumbKey]=localThumbUrl;
    if(!ref[urlKey])ref[urlKey]=localFileUrl;
    return true;
  }catch{
    return false;
  }
}
async function hydratePendingImages(){
  let changed=false;
  const photos=uniqueHomePhotos([state.homePhoto,...(state.homePhotos||[])]);
  for(const photo of photos){
    changed=await hydratePendingImage(photo,photo.offlineId)||changed;
  }
  for(const wish of state.wishes||[]){
    changed=await hydratePendingImage(wish,wish.coverOfflineId,"cover","thumb")||changed;
  }
  for(const message of state.messages||[]){
    for(const image of message.images||[]){
      changed=await hydratePendingImage(image,image.offlineId)||changed;
    }
  }
  for(const goal of state.goals||[]){
    for(const record of goal.records||[]){
      for(const image of record.images||[]){
        changed=await hydratePendingImage(image,image.offlineId)||changed;
      }
    }
  }
  for(const memory of state.memories||[]){
    for(const media of memory.media||[]){
      changed=await hydratePendingImage(media,media.offlineId)||changed;
    }
  }
  for(const note of state.notes||[]){
    for(const media of note.attachments||[]){
      changed=await hydratePendingImage(media,media.offlineId)||changed;
    }
  }
  for(const entry of state.intimacy||[]){
    for(const media of entry.media||[]){
      changed=await hydratePendingImage(media,media.offlineId)||changed;
    }
  }
  if(changed)render();
}
function formatBytes(bytes){
  if(bytes<1024)return `${bytes} B`;
  if(bytes<1024*1024)return `${(bytes/1024).toFixed(0)} KB`;
  return `${(bytes/1024/1024).toFixed(1)} MB`;
}
function canvasBlob(canvas,type,quality){
  return new Promise((resolve,reject)=>canvas.toBlob(
    blob=>blob?resolve(blob):reject(new Error("图片处理失败")),
    type,
    quality
  ));
}
function imageFile(blob,name){
  return new File([blob],name,{type:blob.type,lastModified:Date.now()});
}
async function decodeImage(file){
  if("createImageBitmap" in window){
    try{return await createImageBitmap(file)}
    catch(error){
      if(!window.AppNative?.isNative)throw error;
      // Some Android providers expose a readable file before direct bitmap decoding works.
      file=new Blob([await file.arrayBuffer()],{type:file.type});
    }
  }
  const url=URL.createObjectURL(file);
  try{
    const image=new Image();
    image.src=url;
    await image.decode();
    return image;
  }finally{
    URL.revokeObjectURL(url);
  }
}
function scaledSize(width,height,maxDimension){
  const scale=Math.min(1,maxDimension/Math.max(width,height));
  return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}
async function makeThumbnail(source){
  const size=scaledSize(source.width,source.height,900);
  const canvas=document.createElement("canvas");
  canvas.width=size.width;canvas.height=size.height;
  canvas.getContext("2d").drawImage(source,0,0,size.width,size.height);
  const blob=await canvasBlob(canvas,"image/webp",0.84);
  return imageFile(blob,`thumb-${id()}.webp`);
}
async function makeAvatarThumbnail(file){
  if(!(file instanceof File)||!file.size)return null;
  const source=await decodeImage(file);
  try{
    const edge=Math.max(1,Math.min(source.width,source.height));
    const sourceX=Math.max(0,Math.round((source.width-edge)/2));
    const sourceY=Math.max(0,Math.round((source.height-edge)/2));
    const canvas=document.createElement("canvas");
    canvas.width=192;
    canvas.height=192;
    const context=canvas.getContext("2d");
    context.imageSmoothingEnabled=true;
    context.imageSmoothingQuality="high";
    context.drawImage(source,sourceX,sourceY,edge,edge,0,0,192,192);
    return imageFile(await canvasBlob(canvas,"image/webp",0.8),`avatar-thumb-${id()}.webp`);
  }finally{
    source.close?.();
  }
}
async function backfillAvatarThumbnail(image){
  const path=image?.dataset.avatarPath;
  const fullUrl=image?.dataset.avatarFallback;
  if(!path||!fullUrl||avatarThumbnailBackfills.has(path)||!window.CloudStore?.uploadAvatarThumbnail)return;
  avatarThumbnailBackfills.add(path);
  try{
    const response=await fetch(fullUrl,{cache:"no-store"});
    if(!response.ok)throw new Error("无法读取头像原图");
    const blob=await response.blob();
    const sourceFile=new File([blob],"avatar-source",{type:blob.type||"image/jpeg",lastModified:Date.now()});
    const thumbnail=await makeAvatarThumbnail(sourceFile);
    const uploaded=await window.CloudStore.uploadAvatarThumbnail(path,thumbnail);
    if(!uploaded?.url)return;
    if(cloudStatus.profile?.avatar_path===path)cloudStatus.profile.avatar_thumb_url=uploaded.url;
    for(const profile of Object.values(cloudStatus.memberProfiles||{})){
      if(profile?.avatar_path===path)profile.avatar_thumb_url=uploaded.url;
    }
  }catch(error){
    console.warn("Avatar thumbnail backfill skipped",error);
  }
}
async function prepareImage(file){
  if(!(file instanceof File)||!file.size)return null;
  if(!file.type.startsWith("image/"))throw new Error("请选择图片文件");
  const source=await decodeImage(file);
  try{
    const special=file.type==="image/png"||/截图|screenshot|screen.?shot/i.test(file.name);
    const withinSize=file.size<=500*1024;
    const withinDimensions=Math.max(source.width,source.height)<=1600;
    let optimized=file;
    let compressed=false;

    if(!(withinSize&&withinDimensions)){
      let size=scaledSize(source.width,source.height,1600);
      let quality=special?0.92:0.82;
      let blob=null;
      for(let attempt=0;attempt<8;attempt+=1){
        const canvas=document.createElement("canvas");
        canvas.width=size.width;canvas.height=size.height;
        const context=canvas.getContext("2d");
        context.imageSmoothingEnabled=true;
        context.imageSmoothingQuality="high";
        context.drawImage(source,0,0,size.width,size.height);
        blob=await canvasBlob(canvas,"image/webp",quality);
        if(blob.size<=500*1024)break;
        if(quality>0.76)quality-=0.04;
        else size={width:Math.round(size.width*0.88),height:Math.round(size.height*0.88)};
      }
      optimized=imageFile(blob,`${file.name.replace(/\.[^.]+$/,"")||"photo"}.webp`);
      compressed=true;
    }

    const thumbnail=await makeThumbnail(source);
    return {
      original:file,
      file:optimized,
      thumbnailFile:thumbnail,
      originalSize:file.size,
      finalSize:optimized.size,
      compressed,
      special,
      previewUrl:URL.createObjectURL(optimized)
    };
  }finally{
    source.close?.();
  }
}
function loadVideo(file){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file);
    const video=document.createElement("video");
    let settled=false;
    let timeout=0;
    const cleanup=()=>{
      clearTimeout(timeout);
      video.removeEventListener("loadedmetadata",finish);
      video.removeEventListener("durationchange",finish);
      video.removeEventListener("canplay",finish);
      video.removeEventListener("error",fail);
    };
    const finish=()=>{
      const seekableEnd=video.seekable.length
        ?video.seekable.end(video.seekable.length-1)
        :0;
      const duration=Number.isFinite(video.duration)&&video.duration>0
        ?video.duration
        :seekableEnd;
      if(settled||!Number.isFinite(duration)||duration<=0)return;
      settled=true;
      cleanup();
      resolve({video,url,duration});
    };
    const fail=()=>{
      if(settled)return;
      settled=true;
      cleanup();
      URL.revokeObjectURL(url);
      reject(new Error("无法读取这个视频"));
    };
    video.preload="metadata";
    video.muted=true;
    video.playsInline=true;
    video.addEventListener("loadedmetadata",finish);
    video.addEventListener("durationchange",finish);
    video.addEventListener("canplay",finish);
    video.addEventListener("error",fail);
    timeout=window.setTimeout(fail,12000);
    video.src=url;
    video.load();
  });
}
async function videoThumbnail(video,duration){
  await new Promise(resolve=>{
    const finish=()=>{
      clearTimeout(timeout);
      video.removeEventListener("seeked",finish);
      resolve();
    };
    const timeout=window.setTimeout(finish,1800);
    video.addEventListener("seeked",finish,{once:true});
    try{
      video.currentTime=Math.min(Math.max(.05,duration*.08),Math.max(.05,duration-.05));
    }catch{
      finish();
    }
  });
  const size=scaledSize(video.videoWidth||1280,video.videoHeight||720,900);
  const canvas=document.createElement("canvas");
  canvas.width=size.width;canvas.height=size.height;
  canvas.getContext("2d").drawImage(video,0,0,size.width,size.height);
  return imageFile(await canvasBlob(canvas,"image/webp",.82),`video-cover-${id()}.webp`);
}
async function compressVideo(video,file){
  if(!window.MediaRecorder||typeof video.captureStream!=="function")return {file,compressed:false};
  const stream=video.captureStream();
  const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"]
    .find(type=>MediaRecorder.isTypeSupported(type));
  if(!mime)return {file,compressed:false};
  const chunks=[];
  const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:1600000,audioBitsPerSecond:96000});
  recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data)};
  const finished=new Promise((resolve,reject)=>{
    recorder.onstop=resolve;
    recorder.onerror=()=>reject(new Error("视频压缩失败"));
  });
  video.currentTime=0;
  recorder.start(500);
  await video.play();
  await new Promise(resolve=>video.addEventListener("ended",resolve,{once:true}));
  recorder.stop();
  await finished;
  const blob=new Blob(chunks,{type:mime.split(";")[0]});
  if(!blob.size||blob.size>=file.size)return {file,compressed:false};
  return {
    file:new File([blob],`${file.name.replace(/\.[^.]+$/,"")||"video"}.webm`,{type:blob.type,lastModified:Date.now()}),
    compressed:true
  };
}
async function prepareVideo(file){
  const loaded=await loadVideo(file);
  try{
    if(loaded.duration>30.15)throw new Error("视频不能超过30秒");
    const thumbnailFile=await videoThumbnail(loaded.video,loaded.duration);
    let optimized={file,compressed:false};
    if(file.size>30*1024*1024){
      optimized=await compressVideo(loaded.video,file);
      if(optimized.file!==file){
        let check=null;
        try{check=await loadVideo(optimized.file)}
        catch{optimized={file,compressed:false}}
        finally{
          if(check){
            check.video.pause();
            URL.revokeObjectURL(check.url);
          }
        }
      }
    }
    if(optimized.file.size>30*1024*1024)throw new Error("视频压缩后仍超过30MB，请选择更短的视频");
    return {
      kind:"video",original:file,file:optimized.file,thumbnailFile,
      originalSize:file.size,finalSize:optimized.file.size,
      compressed:optimized.compressed,duration:loaded.duration,
      previewUrl:URL.createObjectURL(thumbnailFile)
    };
  }finally{
    loaded.video.pause();
    URL.revokeObjectURL(loaded.url);
  }
}
async function prepareAttachment(file){
  const mime=String(file.type||"").toLowerCase();
  const name=String(file.name||"").toLowerCase();
  const isAudio=mime.startsWith("audio/")||/\.(m4a|aac|mp3|ogg|oga|wav|flac|opus)$/i.test(name);
  if(mime.startsWith("image/")||/\.(jpe?g|png|webp)$/i.test(name))return {...await prepareImage(file),kind:"image"};
  if(!isAudio&&(mime.startsWith("video/")||/\.(mp4|m4v|mov|webm|3gp|3gpp)$/i.test(name)))return prepareVideo(file);
  if(file.size>15*1024*1024)throw new Error("单个附件不能超过15MB");
  return {
    kind:isAudio?"audio":"file",
    original:file,file,thumbnailFile:null,
    originalSize:file.size,finalSize:file.size,compressed:false,
    previewUrl:""
  };
}
async function resolvePreparedImage(prepared,visibility="shared"){
  if(!prepared?.file?.size)return null;
  const localFileUrl=URL.createObjectURL(prepared.file);
  const localThumbUrl=prepared.thumbnailFile?URL.createObjectURL(prepared.thumbnailFile):"";
  try{
    const offlineId=await keepPendingMedia(prepared);
    return {
      path:null,
      url:localFileUrl,
      thumbPath:null,
      thumbUrl:localThumbUrl,
      localThumbUrl,
      offlineId,
      pendingUpload:true,
      visibility,
      kind:prepared.kind||"image",
      name:prepared.original?.name||prepared.file.name,
      mime:prepared.file.type,
      duration:prepared.duration||0
      ,id:prepared.clientId||id()
    };
  }catch(error){
    if(window.CloudStore?.status().ready){
      const uploaded=await window.CloudStore.uploadMedia(prepared.file,visibility,prepared.thumbnailFile);
      URL.revokeObjectURL(localFileUrl);
      return {
        ...uploaded,localThumbUrl,
        kind:prepared.kind||"image",
        name:prepared.original?.name||prepared.file.name,
        mime:prepared.file.type,
        duration:prepared.duration||0
        ,id:prepared.clientId||id()
      };
    }
  }
  if(prepared.file.size>1.5*1024*1024)throw new Error("文件暂存失败，请联网后重试");
  return {
    path:null,
    url:await fileAsDataUrl(prepared.file),
    thumbPath:null,
    thumbUrl:localThumbUrl,
    localThumbUrl,
    pendingUpload:true,
    visibility,
    kind:prepared.kind||"image",
    name:prepared.original?.name||prepared.file.name,
    mime:prepared.file.type,
    duration:prepared.duration||0
    ,id:prepared.clientId||id()
  };
}
async function resolveImages(prepared,visibility="shared"){
  const list=(prepared||[]).filter(Boolean);
  const uploaded=[];
  for(const item of list)uploaded.push(await resolvePreparedImage(item,visibility));
  return uploaded;
}
function imagePreviewHost(input){
  const parent=input.closest(".account-form-upload")||input.parentElement;
  let host=parent.querySelector(".image-previews");
  if(!host){
    host=document.createElement("div");
    host.className="image-previews";
    input.insertAdjacentElement("afterend",host);
  }
  return host;
}
function renderImagePreviews(input,items){
  const host=imagePreviewHost(input);
  host.innerHTML=items.map((item,index)=>`<div class="image-preview">
    ${item.previewUrl?item.kind==="image"?`<button type="button" class="prepared-image-preview" data-lightbox="${escapeHtml(item.inlineFullUrl||item.previewUrl)}" aria-label="查看${escapeHtml(item.original.name)}大图"><img src="${escapeHtml(item.previewUrl)}" alt="上传前预览"></button>`:`<img src="${escapeHtml(item.previewUrl)}" alt="上传前预览">`:`<i class="attachment-preview-icon"><svg data-lucide="${item.kind==="audio"?"audio-lines":"paperclip"}"></svg></i>`}
    <div><strong>${escapeHtml(item.original.name)}</strong><small>${formatBytes(item.originalSize)} → ${formatBytes(item.finalSize)}</small><span>${item.compressed?(item.special?"文字图片 · 高质量压缩":"文件已压缩"):"文件已准备"}</span></div>
    <button type="button" class="icon-btn compact danger-icon" data-remove-prepared="${index}" title="移除此文件"><i data-lucide="x"></i></button>
  </div>`).join("");
  icons();
}
function uniqueSavedMedia(items=[]){
  const seen=new Set();
  return items.filter((item,index)=>{
    const key=item.id||item.path||item.url||`legacy-${index}`;
    if(seen.has(key))return false;
    seen.add(key);
    return true;
  });
}
function savedMediaThumbnail(item){
  const isVideo=item.kind==="video"
    ||String(item.mime||item.type||"").toLowerCase().startsWith("video/")
    ||/\.(mp4|webm|mov)$/i.test(String(item.name||item.path||""));
  const isAudio=item.kind==="audio"
    ||String(item.mime||item.type||"").toLowerCase().startsWith("audio/")
    ||/\.(mp3|m4a|aac|wav|ogg|webm)$/i.test(String(item.name||item.path||""));
  if(isAudio){
    const audioUrl=item.inlineFullUrl||item.url||"";
    return `<audio class="saved-media-audio" controls preload="metadata" src="${escapeHtml(audioUrl)}"${cacheAttributes(item.path,audioUrl)} aria-label="${escapeHtml(item.name||"录音")}"></audio>`;
  }
  if(!isVideo&&!isVisualMedia(item))return "";
  const thumbPath=item.thumbPath||item.path||"";
  const thumbUrl=item.thumbUrl||item.url||"";
  const fullUrl=item.url||"";
  const fullPath=item.path||"";
  const source=cachedSource(item.localThumbUrl,thumbPath,thumbUrl,EMPTY_IMAGE);
  const action=isVideo
    ?`data-video="${escapeHtml(fullUrl)}" data-video-path="${escapeHtml(fullPath)}" aria-label="播放${escapeHtml(item.name||"视频")}"`
    :`data-lightbox="${escapeHtml(fullUrl)}" data-lightbox-path="${escapeHtml(fullPath)}" aria-label="查看${escapeHtml(item.name||"图片")}大图"`;
  return `<button type="button" class="saved-media-thumb${isVideo?" is-video":""}" ${action}><img src="${escapeHtml(source)}"${cacheAttributes(thumbPath,thumbUrl)} alt="${escapeHtml(item.name||"附件预览")}">${isVideo?'<i data-lucide="play"></i>':""}</button>`;
}
function renderSavedMedia(host,items,kind){
  if(!host)return;
  const heading=items.length?`<small class="saved-media-caption">${kind==="note"?"已保存附件":kind==="memory"?"已保存的照片或视频":"已保存图片"}</small>`:"";
  host.innerHTML=heading+items.map(item=>`<div class="saved-media-item">
    ${savedMediaThumbnail(item)||`<i data-lucide="${item.kind==="video"?"video":item.kind==="audio"?"audio-lines":"paperclip"}"></i>`}
    <span>${escapeHtml(item.name||"已保存附件")}</span>
    <button type="button" class="icon-btn compact danger-icon" data-remove-saved-media="${kind}:${escapeHtml(item.id)}" title="移除附件"><i data-lucide="x"></i></button>
  </div>`).join("");
  icons();
  hydrateVisibleMedia(host).catch(()=>{});
}
function removeCloudMedia(items){
  for(const item of items||[]){
    if(item.path||item.thumbPath)queueCloudDelete("",null,[item.path,item.thumbPath]);
    if(item.offlineId)deletePendingMedia(item.offlineId).catch(()=>{});
  }
}
async function downloadBlob(blob,name){
  if(window.AppNative?.isNative){
    await window.AppNative.saveBlob(blob,name);
    return;
  }
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;
  link.download=name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function urlAsDataUrl(url){
  if(!url)return "";
  if(String(url).startsWith("data:"))return url;
  const response=await fetch(url);
  if(!response.ok)throw new Error(`图片读取失败：${response.status}`);
  return fileAsDataUrl(await response.blob());
}
function dataUrlAsFile(dataUrl,name){
  const [header,data]=String(dataUrl).split(",");
  const type=header.match(/data:([^;]+)/)?.[1]||"image/webp";
  const binary=atob(data);
  const bytes=new Uint8Array(binary.length);
  for(let index=0;index<binary.length;index+=1)bytes[index]=binary.charCodeAt(index);
  return new File([bytes],name,{type});
}
function backupDataAsFile(dataUrl,name="file"){
  const type=String(dataUrl).match(/^data:([^;]+)/)?.[1]||"application/octet-stream";
  const extension={
    "image/webp":"webp","image/jpeg":"jpg","image/png":"png",
    "video/mp4":"mp4","video/webm":"webm",
    "audio/mpeg":"mp3","audio/mp4":"m4a","audio/webm":"webm",
    "application/pdf":"pdf"
  }[type]||String(name).split(".").pop()||"bin";
  const base=String(name||"file").replace(/\.[^.]+$/,"")||"file";
  return dataUrlAsFile(dataUrl,`${base}.${extension}`);
}
async function exportBackup(){
  const snapshot=clone(state);
  const media=[];
  const capturedMedia=new Map();
  let failed=0;
  const capture=async(url,label,path="")=>{
    const sourceKey=path||url;
    if(!sourceKey||(!path&&String(url).startsWith("./assets/")))return null;
    if(capturedMedia.has(sourceKey))return capturedMedia.get(sourceKey);
    try{
      if(!url&&path&&window.CloudStore?.getMediaUrl)url=await window.CloudStore.getMediaUrl(path);
      if(!url)return null;
      const mediaId=`media-${media.length+1}`;
      media.push({id:mediaId,label,data:await urlAsDataUrl(url)});
      capturedMedia.set(sourceKey,mediaId);
      return mediaId;
    }catch(error){
      console.warn("Backup image skipped",error);
      failed+=1;
      return null;
    }
  };

  for(const wish of snapshot.wishes||[]){
    const original=state.wishes.find(item=>item.id===wish.id)||wish;
    const fullId=await capture(original.cover,`${wish.title||"愿望"}-原图`,original.coverPath);
    const thumbId=await capture(original.thumb,`${wish.title||"愿望"}-缩略图`,original.thumbPath);
    wish.backupMedia=fullId?{fullId,thumbId}:null;
    wish.coverPath=null;wish.thumbPath=null;
    wish.cover=fullId?"":"./assets/images/wish-default.jpg";
    wish.thumb="";
  }
  for(const message of snapshot.messages||[]){
    const original=state.messages.find(item=>item.id===message.id)||message;
    message.images=[];
    for(let index=0;index<(original.images||[]).length;index+=1){
      const image=original.images[index];
      const fullId=await capture(image.url,`留言-${message.id}-${index+1}-原图`,image.path);
      if(!fullId)continue;
      const thumbId=await capture(image.thumbUrl,`留言-${message.id}-${index+1}-缩略图`,image.thumbPath);
      message.images.push({backupMedia:{fullId,thumbId}});
    }
    delete message.image;
    delete message.imagePath;
  }
  for(const goal of snapshot.goals||[]){
    const original=state.goals.find(item=>item.id===goal.id)||goal;
    for(const record of goal.records||[]){
      const source=original.records.find(item=>item.id===record.id)||record;
      record.images=[];
      for(let index=0;index<(source.images||[]).length;index+=1){
        const image=source.images[index];
        const fullId=await capture(image.url,`进展-${goal.title}-${record.date}-${index+1}`,image.path);
        if(!fullId)continue;
        const thumbId=await capture(image.thumbUrl,`进展-${goal.title}-${record.date}-${index+1}-缩略图`,image.thumbPath);
        record.images.push({backupMedia:{fullId,thumbId}});
      }
    }
  }
  for(const memory of snapshot.memories||[]){
    const original=state.memories.find(item=>item.id===memory.id)||memory;
    memory.media=[];
    for(let index=0;index<(original.media||[]).length;index+=1){
      const item=original.media[index];
      const fullId=await capture(item.url,`回忆-${memory.id}-${index+1}`,item.path);
      if(!fullId)continue;
      const thumbId=await capture(item.thumbUrl,`回忆-${memory.id}-${index+1}-缩略图`,item.thumbPath);
      memory.media.push({...item,path:null,url:"",thumbPath:null,thumbUrl:"",backupMedia:{fullId,thumbId}});
    }
  }
  for(const note of snapshot.notes||[]){
    const original=state.notes.find(item=>item.id===note.id)||note;
    note.attachments=[];
    for(let index=0;index<(original.attachments||[]).length;index+=1){
      const item=original.attachments[index];
      const fullId=await capture(item.url,`笔记-${note.id}-${index+1}`,item.path);
      if(!fullId)continue;
      const thumbId=await capture(item.thumbUrl,`笔记-${note.id}-${index+1}-缩略图`,item.thumbPath);
      note.attachments.push({...item,path:null,url:"",thumbPath:null,thumbUrl:"",backupMedia:{fullId,thumbId}});
    }
  }
  for(const entry of snapshot.intimacy||[]){
    const original=state.intimacy.find(item=>item.id===entry.id)||entry;
    entry.media=[];
    for(let index=0;index<(original.media||[]).length;index+=1){
      const item=original.media[index];
      const fullId=await capture(item.url,`日历-${entry.id}-${index+1}`,item.path);
      if(!fullId)continue;
      const thumbId=await capture(item.thumbUrl,`日历-${entry.id}-${index+1}-缩略图`,item.thumbPath);
      entry.media.push({...item,path:null,url:"",thumbPath:null,thumbUrl:"",backupMedia:{fullId,thumbId}});
    }
  }
  const activePhotoKey=photoKey(snapshot.homePhoto||{});
  snapshot.homePhotos=uniqueHomePhotos([snapshot.homePhoto,...(snapshot.homePhotos||[])]);
  for(const photo of snapshot.homePhotos){
    const original=uniqueHomePhotos([state.homePhoto,...(state.homePhotos||[])])
      .find(item=>photoKey(item)===photoKey(photo))||photo;
    const fullId=await capture(original.url,`首页照片-${photo.title||photo.date||"原图"}`,original.path);
    const thumbId=await capture(original.thumbUrl,`首页照片-${photo.title||photo.date||"缩略图"}`,original.thumbPath);
    photo.backupMedia=fullId?{fullId,thumbId}:null;
    photo.path=null;photo.thumbPath=null;
    photo.url=fullId?"":"./assets/images/home-photo.jpg";
    photo.thumbUrl="";
  }
  snapshot.homePhoto=snapshot.homePhotos.find(photo=>photoKey(photo)===activePhotoKey)||snapshot.homePhotos[0]||null;

  const avatarData=await capture(cloudStatus.profile?.avatar_url,"账号头像");
  const backup={
    format:"couple-life-dashboard-backup",
    version:1,
    exportedAt:new Date().toISOString(),
    sourceProvider:cloudStatus.provider||"local",
    profile:{
      displayName:cloudStatus.profile?.display_name||"",
      avatarMediaId:avatarData
    },
    state:snapshot,
    media
  };
  await downloadBlob(
    new Blob([JSON.stringify(backup)],{type:"application/json"}),
    `月亮生活看板备份-${today()}.couple-backup.json`
  );
  toast(failed?`备份已导出，${failed}个文件读取失败`:"完整备份已导出");
}
function clearImportedCreators(value){
  ["tasks","wishes","goals","expenses","messages","memories","notes","futureLetters","intimacy","sleepReports"].forEach(key=>{
    (value[key]||[]).forEach(item=>delete item.creatorId);
  });
  (value.homePhotos||[]).forEach(item=>delete item.creatorId);
  value.homeSettingsCreatorId=null;
  return value;
}
async function importBackup(file){
  const backup=JSON.parse(await file.text());
  if(backup.format!=="couple-life-dashboard-backup"||backup.version!==1){
    throw new Error("这不是可识别的生活看板备份文件");
  }
  if(window.CloudStore?.refresh)await window.CloudStore.refresh();
  if(!window.CloudStore?.status().ready){
    throw new Error("备份文件可以读取，但当前网页还没有完成登录或情侣空间连接。请先在“账号与同步”中看到情侣空间名称，再重新导入");
  }
  await window.CloudStore.ensurePhotoSyncReady();
  const media=new Map((backup.media||[]).map(item=>[item.id,item.data]));
  const restored=clearImportedCreators(backup.state||{});
  const restoreMediaList=async(items,prefix,visibility="shared")=>{
    const output=[];
    for(let index=0;index<(items||[]).length;index+=1){
      const item=items[index];
      const ref=item.backupMedia;
      if(!ref?.fullId||!media.has(ref.fullId))continue;
      const full=backupDataAsFile(
        media.get(ref.fullId),
        item.name||`${prefix}-${index+1}`
      );
      const thumb=ref.thumbId&&media.has(ref.thumbId)
        ?backupDataAsFile(media.get(ref.thumbId),`${prefix}-${index+1}-thumb.webp`)
        :null;
      const uploaded=await window.CloudStore.uploadMedia(full,visibility,thumb);
      const restoredItem={...item,...uploaded};
      delete restoredItem.backupMedia;
      output.push(restoredItem);
    }
    return output;
  };
  for(const wish of restored.wishes||[]){
    const ref=wish.backupMedia;
    if(ref?.fullId&&media.has(ref.fullId)){
      const full=backupDataAsFile(media.get(ref.fullId),`${wish.id||id()}-full.webp`);
      const thumb=ref.thumbId&&media.has(ref.thumbId)
        ?backupDataAsFile(media.get(ref.thumbId),`${wish.id||id()}-thumb.webp`)
        :null;
      const uploaded=await window.CloudStore.uploadMedia(full,wish.visibility||"shared",thumb);
      wish.coverPath=uploaded.path;wish.cover=uploaded.url;
      wish.thumbPath=uploaded.thumbPath;wish.thumb=uploaded.thumbUrl;
    }
    delete wish.backupMedia;
  }
  for(const message of restored.messages||[]){
    const images=[];
    for(let index=0;index<(message.images||[]).length;index+=1){
      const ref=message.images[index].backupMedia;
      if(!ref?.fullId||!media.has(ref.fullId))continue;
      const full=backupDataAsFile(media.get(ref.fullId),`${message.id||id()}-${index+1}.webp`);
      const thumb=ref.thumbId&&media.has(ref.thumbId)
        ?backupDataAsFile(media.get(ref.thumbId),`${message.id||id()}-${index+1}-thumb.webp`)
        :null;
      images.push(await window.CloudStore.uploadMedia(full,message.visibility||"shared",thumb));
    }
    message.images=images;
  }
  for(const goal of restored.goals||[]){
    for(const record of goal.records||[]){
      const images=[];
      for(let index=0;index<(record.images||[]).length;index+=1){
        const ref=record.images[index].backupMedia;
        if(!ref?.fullId||!media.has(ref.fullId))continue;
        const full=backupDataAsFile(media.get(ref.fullId),`${record.id||id()}-${index+1}.webp`);
        const thumb=ref.thumbId&&media.has(ref.thumbId)
          ?backupDataAsFile(media.get(ref.thumbId),`${record.id||id()}-${index+1}-thumb.webp`)
          :null;
        images.push(await window.CloudStore.uploadMedia(full,goal.visibility||"shared",thumb));
      }
      record.images=images;
    }
  }
  for(const memory of restored.memories||[]){
    memory.media=await restoreMediaList(memory.media,`memory-${memory.id}`,memory.visibility||"shared");
  }
  for(const note of restored.notes||[]){
    note.attachments=await restoreMediaList(note.attachments,`note-${note.id}`,note.visibility||"shared");
  }
  for(const entry of restored.intimacy||[]){
    entry.media=await restoreMediaList(entry.media,`calendar-${entry.id}`,entry.visibility||"shared");
  }
  restored.homePhotos=restored.homePhotos||[restored.homePhoto].filter(Boolean);
  for(const photo of restored.homePhotos){
    const ref=photo.backupMedia;
    if(ref?.fullId&&media.has(ref.fullId)){
      const full=backupDataAsFile(media.get(ref.fullId),photo.name||`${photo.id||id()}-home.webp`);
      const thumb=ref.thumbId&&media.has(ref.thumbId)
        ?backupDataAsFile(media.get(ref.thumbId),`${photo.id||id()}-thumb.webp`)
        :null;
      const uploaded=await window.CloudStore.uploadMedia(full,"shared",thumb);
      Object.assign(photo,{path:uploaded.path,url:uploaded.url,thumbPath:uploaded.thumbPath,thumbUrl:uploaded.thumbUrl});
    }
    delete photo.backupMedia;
  }
  const activePhotoKey=photoKey(restored.homePhoto||{});
  restored.homePhoto=restored.homePhotos.find(photo=>photoKey(photo)===activePhotoKey)||restored.homePhotos[0]||restored.homePhoto;
  if(restored.homePhoto)delete restored.homePhoto.backupMedia;
  if(backup.profile?.displayName){
    const avatar=backup.profile.avatarMediaId&&media.has(backup.profile.avatarMediaId)
      ?backupDataAsFile(media.get(backup.profile.avatarMediaId),"avatar.webp")
      :null;
    await window.CloudStore.updateProfile(backup.profile.displayName,avatar);
  }
  if(window.CloudStore.saveFutureLetter){
    const migrated=[];
    for(const letter of restored.futureLetters||[]){
      if(!letter.text)continue;
      migrated.push(await window.CloudStore.saveFutureLetter(letter));
    }
    restored.futureLetters=migrated;
  }
  await ensureSyncBaseline();
  const combined={...state};
  for(const key of ["tasks","wishes","goals","expenses","messages","memories","notes","futureLetters","intimacy","sleepReports","homePhotos"]){
    combined[key]=[...new Map([...(state[key]||[]),...(restored[key]||[])]
      .map(item=>[item.id||item.cloudId||`${item.owner}:${item.month}`,item])).values()];
  }
  state=normalizeStateImages(combined);
  save();
  flushLocalState();
  await syncCloud(true);
  cloudStatus=window.CloudStore.status();
  render();
  toast(syncMeta.dirty?"备份已合并到本机，尚有记录待同步":"备份已逐条合并到云端");
}
function syncSpaceStatus(){
  const status=document.querySelector("#space-status");
  const name=document.querySelector("#space-name");
  const avatars=document.querySelector("#space-control .avatars");
  const syncButton=document.querySelector("#sync");
  if(!status||!name)return;
  const currentMember=avatars?.querySelector(currentOwnerKey()==="b"?".member-b":".member-a");
  if(currentMember&&currentMember!==avatars.firstElementChild)avatars.prepend(currentMember);
  if(cloudStatus.ready){
    name.textContent=cloudStatus.space?.name||"我们的情侣空间";
    status.textContent=syncInProgress
      ?"正在同步"
      :syncMeta.dirty
        ?"本地已保存 · 待同步"
        :syncMeta.remoteChanged
          ?"云端有更新 · 点击同步"
          :"已同步";
    if(syncButton){
      syncButton.title=syncInProgress?"正在同步":syncMeta.dirty?"本地已保存，点击同步到云端":syncMeta.remoteChanged?"云端有更新，点击读取":"立即检查云端更新";
      syncButton.classList.toggle("has-pending",Boolean(syncMeta.dirty||syncMeta.remoteChanged));
    }
  }else if(cloudStatus.signedIn){
    name.textContent="创建或加入空间";
    status.textContent="账号已登录";
  }else{
    name.textContent="月亮的小家";
    status.textContent=cloudStatus.configured?"点击登录同步":"本地模式";
  }
}
function syncAuthGate(){
  const locked=Boolean(cloudStatus.configured&&!cloudStatus.signedIn);
  document.body.classList.remove("auth-pending");
  document.body.classList.toggle("auth-locked",locked);
  const form=document.querySelector("#login-form");
  if(form){
    form.querySelectorAll("input").forEach(input=>{input.disabled=!locked});
    const submit=form.querySelector('[type="submit"]');
    submit.disabled=!locked;
    submit.textContent="登录";
  }
  if(locked){
    document.querySelectorAll("dialog[open]").forEach(dialog=>dialog.close());
    document.querySelector("#content").replaceChildren();
    document.querySelector("#account-content").replaceChildren();
  }
}
function localThumbnailMap(){
  const map={photos:new Map(),wishes:new Map()};
  for(const photo of uniqueHomePhotos([state.homePhoto,...(state.homePhotos||[])])){
    const key=photo.path||photo.id;
    if(key&&photo.localThumbUrl)map.photos.set(key,photo.localThumbUrl);
  }
  for(const wish of state.wishes||[]){
    const key=wish.coverPath||wish.id;
    if(key&&wish.localThumbUrl)map.wishes.set(key,wish.localThumbUrl);
  }
  return map;
}
function restoreLocalThumbnails(remote){
  const thumbnails=localThumbnailMap();
  const restore=photo=>{
    if(!photo)return photo;
    const localThumbUrl=thumbnails.photos.get(photo.path||photo.id);
    return localThumbUrl?{...photo,localThumbUrl}:photo;
  };
  remote.homePhoto=restore(remote.homePhoto);
  remote.homePhotos=(remote.homePhotos||[]).map(restore);
  remote.wishes=(remote.wishes||[]).map(wish=>{
    const localThumbUrl=thumbnails.wishes.get(wish.coverPath||wish.id);
    return localThumbUrl?{...wish,localThumbUrl}:wish;
  });
  return remote;
}
function displayMediaRequest(path){
  return new Request(new URL(`./__media_cache__/${encodeURIComponent(path)}`,location.href).href);
}
async function persistentMediaUrl(path,remoteUrl){
  const key=String(path||remoteUrl||"");
  if(!key)return "";
  if(displayMediaUrls.has(key))return displayMediaUrls.get(key);
  let response=null;
  if("caches" in window&&path){
    const cache=await caches.open(DISPLAY_MEDIA_CACHE);
    response=await cache.match(displayMediaRequest(path));
    if(!response&&!remoteUrl&&window.CloudStore?.getMediaUrl){
      remoteUrl=await window.CloudStore.getMediaUrl(path);
    }
    if(!response&&remoteUrl){
      const downloaded=await fetch(remoteUrl,{cache:"force-cache"});
      if(!downloaded.ok)throw new Error("图片读取失败");
      await cache.put(displayMediaRequest(path),downloaded.clone());
      response=downloaded;
    }
  }else{
    if(!remoteUrl&&path&&window.CloudStore?.getMediaUrl){
      remoteUrl=await window.CloudStore.getMediaUrl(path);
    }
    if(remoteUrl)response=await fetch(remoteUrl,{cache:"force-cache"});
  }
  if(!response?.ok)return remoteUrl||"";
  const objectUrl=URL.createObjectURL(await response.blob());
  displayMediaUrls.set(key,objectUrl);
  return objectUrl;
}
async function refreshPersistentMediaUrl(path){
  if(!path)return "";
  displayMediaUrls.delete(path);
  if("caches" in window){
    try{
      const cache=await caches.open(DISPLAY_MEDIA_CACHE);
      await cache.delete(displayMediaRequest(path));
    }catch{}
  }
  const remoteUrl=await window.CloudStore?.getMediaUrl?.(path);
  return remoteUrl?persistentMediaUrl(path,remoteUrl):"";
}
async function hydrateVisibleMedia(root=document){
  const targets=[...root.querySelectorAll("[data-cache-path]")]
    .filter(element=>element.dataset.cacheLoaded!=="true");
  const pending=[];
  let cache=null;
  if("caches" in window){
    try{cache=await caches.open(DISPLAY_MEDIA_CACHE)}catch{cache=null}
  }
  for(const element of targets){
    const path=element.dataset.cachePath;
    const knownUrl=displayMediaUrls.get(path);
          if(knownUrl){
      if(element instanceof HTMLImageElement||element instanceof HTMLMediaElement)element.src=knownUrl;
      else element.style.backgroundImage=`url("${knownUrl.replace(/"/g,"%22")}")`;
      element.dataset.cacheLoaded="true";
      continue;
    }
    if(cache&&path){
      try{
        const cached=await cache.match(displayMediaRequest(path));
        if(cached?.ok){
          const objectUrl=URL.createObjectURL(await cached.blob());
          displayMediaUrls.set(path,objectUrl);
          if(element instanceof HTMLImageElement||element instanceof HTMLMediaElement)element.src=objectUrl;
          else element.style.backgroundImage=`url("${objectUrl.replace(/"/g,"%22")}")`;
          element.dataset.cacheLoaded="true";
          continue;
        }
      }catch{}
    }
    pending.push(element);
  }
  const missingPaths=[...new Set(pending
    .map(element=>element.dataset.cachePath)
    .filter(Boolean))];
  let signedUrls={};
  if(missingPaths.length&&window.CloudStore?.getMediaUrls){
    try{signedUrls=await window.CloudStore.getMediaUrls(missingPaths)}
    catch{signedUrls={}}
  }
  await Promise.all(pending.map(async element=>{
    const path=element.dataset.cachePath;
    let remoteUrl=signedUrls[path]||element.dataset.cacheUrl||"";
    if(!remoteUrl&&window.CloudStore?.getMediaUrl){
      try{remoteUrl=await window.CloudStore.getMediaUrl(path)}catch{}
    }
    if(!path)return;
    element.dataset.cacheLoaded="loading";
    try{
      const url=await persistentMediaUrl(path,remoteUrl);
      if(!url)throw new Error("图片地址暂不可用");
      if(element instanceof HTMLImageElement||element instanceof HTMLMediaElement)element.src=url;
      else element.style.backgroundImage=`url("${url.replace(/"/g,"%22")}")`;
      element.dataset.cacheLoaded="true";
    }catch{
      try{
        const url=await refreshPersistentMediaUrl(path);
        if(!url)throw new Error("图片地址暂不可用");
        if(element instanceof HTMLImageElement||element instanceof HTMLMediaElement)element.src=url;
        else element.style.backgroundImage=`url("${url.replace(/"/g,"%22")}")`;
        element.dataset.cacheLoaded="true";
      }catch{
        element.dataset.cacheLoaded="error";
      }
    }
  }));
}
async function uploadPendingMediaRef(ref,uploaded){
  if(!ref?.pendingUpload)return ref;
  if(ref.offlineId&&uploaded.has(ref.offlineId))return {...uploaded.get(ref.offlineId)};
  let file=null;
  let thumbnailFile=null;
  if(ref.offlineId){
    const pending=await readPendingMedia(ref.offlineId);
    file=pending?.file||null;
    thumbnailFile=pending?.thumbnailFile||null;
  }else if(String(ref.url||"").startsWith("data:")){
    file=dataUrlAsFile(ref.url,`offline-${id()}.webp`);
    thumbnailFile=String(ref.thumbUrl||"").startsWith("data:")
      ?dataUrlAsFile(ref.thumbUrl,`offline-${id()}-thumb.webp`)
      :null;
  }
  if(!file&&String(ref.url||"").startsWith("blob:")){
    try{
      const response=await fetch(ref.url);
      if(response.ok){
        const blob=await response.blob();
        file=new File([blob],ref.name||`offline-${id()}`,{type:blob.type||ref.mime||"application/octet-stream"});
      }
    }catch{}
  }
  if(!thumbnailFile&&String(ref.thumbUrl||"").startsWith("blob:")){
    try{
      const response=await fetch(ref.thumbUrl);
      if(response.ok){
        const blob=await response.blob();
        thumbnailFile=new File([blob],`offline-${id()}-thumb.webp`,{type:blob.type||"image/webp"});
      }
    }catch{}
  }
  if(!file)throw new Error("有一张待上传图片未能从本机缓存读取，请重新选择该图片");
  const result=await window.CloudStore.uploadMedia(file,ref.visibility||"shared",thumbnailFile);
  const resolved={
    ...ref,...result,
    localThumbUrl:ref.localThumbUrl||ref.thumbUrl||"",
    pendingUpload:false
  };
  if(ref.offlineId){
    uploaded.set(ref.offlineId,resolved);
    await deletePendingMedia(ref.offlineId).catch(()=>{});
  }
  return resolved;
}
async function uploadPendingMediaInState(){
  const uploaded=new Map();
  const photos=uniqueHomePhotos([state.homePhoto,...(state.homePhotos||[])]);
  for(const photo of photos){
    if(!photo.pendingUpload)continue;
    Object.assign(photo,await uploadPendingMediaRef(photo,uploaded));
    delete photo.offlineId;
  }
  const activeKey=photoKey(state.homePhoto||{});
  state.homePhotos=photos;
  state.homePhoto=photos.find(photo=>photoKey(photo)===activeKey)||photos[0]||state.homePhoto;

  for(const wish of state.wishes||[]){
    if(!wish.coverPendingUpload)continue;
    const resolved=await uploadPendingMediaRef({
      pendingUpload:true,
      offlineId:wish.coverOfflineId,
      url:wish.cover,
      thumbUrl:wish.thumb,
      localThumbUrl:wish.localThumbUrl,
      visibility:wish.visibility
    },uploaded);
    Object.assign(wish,{
      coverPath:resolved.path,
      cover:resolved.url,
      thumbPath:resolved.thumbPath,
      thumb:resolved.thumbUrl,
      localThumbUrl:resolved.localThumbUrl,
      coverPendingUpload:false
    });
    delete wish.coverOfflineId;
  }
  for(const message of state.messages||[]){
    for(let index=0;index<(message.images||[]).length;index+=1){
      message.images[index]=await uploadPendingMediaRef(message.images[index],uploaded);
      delete message.images[index].offlineId;
    }
  }
  for(const goal of state.goals||[]){
    for(const record of goal.records||[]){
      for(let index=0;index<(record.images||[]).length;index+=1){
        record.images[index]=await uploadPendingMediaRef(record.images[index],uploaded);
        delete record.images[index].offlineId;
      }
    }
  }
  for(const memory of state.memories||[]){
    for(let index=0;index<(memory.media||[]).length;index+=1){
      memory.media[index]=await uploadPendingMediaRef(memory.media[index],uploaded);
      delete memory.media[index].offlineId;
    }
  }
  for(const note of state.notes||[]){
    for(let index=0;index<(note.attachments||[]).length;index+=1){
      note.attachments[index]=await uploadPendingMediaRef(note.attachments[index],uploaded);
      delete note.attachments[index].offlineId;
    }
  }
  for(const entry of state.intimacy||[]){
    for(let index=0;index<(entry.media||[]).length;index+=1){
      entry.media[index]=await uploadPendingMediaRef(entry.media[index],uploaded);
      delete entry.media[index].offlineId;
    }
  }
}
function syncTypeLabel(type){
  return {
    task:"计划",wish:"愿望",goal:"成长目标",message:"留言",
    memory:"生活回忆",note:"共享笔记",
    expense:"支出记录",sleep:"睡眠月报",intimacy:"亲密日历",
    future_letter:"未来信件",space_settings:"首页与共同设置"
  }[type]||"记录";
}
function chooseLocalConflict(type,showMessage){
  if(!showMessage)return null;
  if(syncConflictChoice!==null)return syncConflictChoice;
  syncConflictChoice=confirm(
    `${syncTypeLabel(type)}在另一台设备上也被修改了。\n\n`+
    "本次同步如有多条冲突，将统一采用你的选择。\n"+
    "点击“确定”保留本机版本并上传；点击“取消”保留云端版本。"
  );
  return syncConflictChoice;
}
function nestedItemTime(item){
  return String(item?.updatedAt||item?.createdAt||item?.date||"");
}
function mergeNestedItems(localItems=[],remoteItems=[]){
  const merged=new Map();
  for(const item of remoteItems||[]){
    if(item?.id)merged.set(String(item.id),item);
  }
  for(const item of localItems||[]){
    if(!item?.id)continue;
    const key=String(item.id);
    const remote=merged.get(key);
    if(!remote){
      merged.set(key,item);
      continue;
    }
    const localTime=nestedItemTime(item);
    const remoteTime=nestedItemTime(remote);
    merged.set(key,localTime>=remoteTime?{...remote,...item}:{...item,...remote});
  }
  return [...merged.values()].sort((a,b)=>
    nestedItemTime(a).localeCompare(nestedItemTime(b))
  );
}
function recomputeGoalProgress(payload){
  const records=Array.isArray(payload.records)?payload.records:[];
  const totals={a:0,b:0};
  for(const record of records){
    const amount=Number(record.amount||0);
    const participant=record.participant==="shared"
      ?"shared"
      :(record.participant==="b"?"b":"a");
    if(participant==="shared"){
      totals.a+=amount;
      totals.b+=amount;
    }else{
      totals[participant]+=amount;
    }
  }
  const previous=payload.memberProgress||{};
  totals.a=Math.max(totals.a,Number(previous.a||0));
  totals.b=Math.max(totals.b,Number(previous.b||0));
  if(payload.owner==="shared"){
    payload.memberProgress=totals;
    payload.current=Math.min(totals.a,totals.b);
  }else{
    payload.current=Math.max(
      Number(payload.current||0),
      totals[payload.owner==="b"?"b":"a"]
    );
  }
  return payload;
}
function mergeConcurrentPayload(type,localPayload,remotePayload){
  const local=localPayload||{};
  const remote=remotePayload||{};
  const merged={...remote,...local};
  if(type==="goal"){
    merged.records=mergeNestedItems(local.records,remote.records);
    return recomputeGoalProgress(merged);
  }
  if(type==="message"){
    merged.replies=mergeNestedItems(local.replies,remote.replies);
    return merged;
  }
  return merged;
}
function applyMergedPayloadToState(type,clientId,payload){
  if(type==="goal"){
    const item=state.goals.find(goal=>goal.id===clientId);
    if(item)Object.assign(item,payload);
  }
  if(type==="message"){
    const item=state.messages.find(message=>message.id===clientId);
    if(item)Object.assign(item,payload);
  }
}
function isNestedMergeableRow(row){
  return row.type==="goal"||row.type==="message";
}
async function syncPendingFutureLetters(remoteVersions,showMessage){
  const resolved=[];
  let unresolved=false;
  let choseCloud=false;
  let changed=false;
  for(let index=0;index<(state.futureLetters||[]).length;index+=1){
    const letter=state.futureLetters[index];
    if(!letter._pendingAction)continue;
    const key=`future_letter:${letter.id}`;
    const expected=syncMeta.recordVersions?.[key]||null;
    const remote=remoteVersions[key]||null;
    const conflict=expected?remote!==expected:Boolean(remote);
    if(conflict){
      const choice=chooseLocalConflict("future_letter",showMessage);
      if(choice===null){unresolved=true;continue}
      if(choice===false){
        delete letter._pendingAction;
        choseCloud=true;
        resolved.push(key);
        continue;
      }
    }
    let saved;
    if(letter._pendingAction==="create"){
      saved=await window.CloudStore.saveFutureLetter(letter);
    }else{
      try{saved=await window.CloudStore.updateFutureLetter(letter)}
      catch{saved=await window.CloudStore.saveFutureLetter(letter)}
    }
    state.futureLetters[index]={...letter,...saved};
    delete state.futureLetters[index]._pendingAction;
    resolved.push(key);
    changed=true;
  }
  return {resolved,unresolved,choseCloud,changed};
}
async function syncCloud(showMessage=true){
  if(!window.CloudStore?.status().ready){
    toast("本地记录已经保存；连接云端后再同步");
    return;
  }
  if(syncInProgress)return;
  syncConflictChoice=null;
  syncInProgress=true;
  syncSpaceStatus();
  try{
    await window.CloudStore.ensurePhotoSyncReady();
    if(syncMeta.dirty){
      await upgradeV67SyncBaseline();
      await ensureSyncBaseline();
      const syncRevision=Number(syncMeta.localRevision||0);
      const recordDeletes=(syncMeta.pendingDeletes||[]).map(item=>({...item}));
      const mediaDeletes=[...(syncMeta.pendingMediaDeletes||[])];
      const remoteSpaceVersion=await window.CloudStore.getSpaceVersion();
      const remoteVersions=await window.CloudStore.getRecordVersions();
      await uploadPendingMediaInState();
      flushLocalState();
      const rows=currentCloudRows();
      const deletingKeys=new Set(recordDeletes.map(item=>`${item.type}:${item.clientId}`));
      const changedRows=rows.filter(row=>
        !deletingKeys.has(rowKey(row))
        &&rowHash(row)!==syncMeta.recordHashes?.[rowKey(row)]
      );
      const completedDeletes=[];
      const savedRows=[];
      const conflicts=[];
      const mergeFailures=[];
      let choseCloud=false;
      let changedCloud=false;

      const futureResult=await syncPendingFutureLetters(remoteVersions,showMessage);
      choseCloud=choseCloud||futureResult.choseCloud;
      changedCloud=changedCloud||futureResult.changed;
      if(futureResult.unresolved)conflicts.push("future_letter");

      for(const item of recordDeletes){
        const key=`${item.type}:${item.clientId}`;
        const expected=syncMeta.recordVersions?.[key]||null;
        const remote=remoteVersions[key]||null;
        if(!remote){
          completedDeletes.push(item);
          delete syncMeta.recordHashes[key];
          delete syncMeta.recordVersions[key];
          continue;
        }
        const conflict=expected?remote!==expected:Boolean(remote);
        if(conflict){
          const choice=chooseLocalConflict(item.type,showMessage);
          if(choice===null){conflicts.push(key);continue}
          if(choice===false){
            completedDeletes.push(item);
            choseCloud=true;
            continue;
          }
        }
        if(item.type==="future_letter"){
          await window.CloudStore.deleteFutureLetter(item.clientId);
        }else{
          const deleted=await window.CloudStore.deleteRecordVersioned(
            item.type,item.clientId,expected,conflict
          );
          if(deleted.conflict){conflicts.push(key);continue}
        }
        completedDeletes.push(item);
        delete syncMeta.recordHashes[key];
        delete syncMeta.recordVersions[key];
        changedCloud=true;
      }

      for(const row of changedRows){
        const key=rowKey(row);
        const expected=syncMeta.recordVersions?.[key]||null;
        let result=await window.CloudStore.saveRecord(row,expected,false);
        if(result.conflict){
          if(isNestedMergeableRow(row)){
            try{
              const remoteRow=await window.CloudStore.readRecord(row.type,row.client_id);
              if(!remoteRow){
                mergeFailures.push(key);
                conflicts.push(key);
                continue;
              }
              const mergedPayload=mergeConcurrentPayload(
                row.type,row.payload,remoteRow.payload
              );
              const mergedRow={
                ...row,
                visibility:remoteRow.visibility||row.visibility,
                payload:mergedPayload
              };
              result=await window.CloudStore.saveRecord(mergedRow,expected,true);
              if(!result.conflict){
                applyMergedPayloadToState(row.type,row.client_id,mergedPayload);
                row.payload=mergedPayload;
              }
            }catch(error){
              console.warn("Incremental merge failed",error);
              mergeFailures.push(key);
              conflicts.push(key);
              continue;
            }
          }else{
          const choice=chooseLocalConflict(row.type,showMessage);
          if(choice===null){conflicts.push(key);continue}
          if(choice===false){
            choseCloud=true;
            continue;
          }
          result=await window.CloudStore.saveRecord(row,expected,true);
          }
        }
        if(result.conflict){conflicts.push(key);continue}
        syncMeta.recordHashes[key]=rowHash(row);
        syncMeta.recordVersions[key]=result.updatedAt;
        savedRows.push(key);
        changedCloud=true;
      }

      let nextSpaceVersion=remoteSpaceVersion;
      if(changedCloud){
        ignoreRemoteUntil=Date.now()+6500;
        nextSpaceVersion=await window.CloudStore.touchSpaceVersion();
        if(futureResult.resolved.length){
          const latestVersions=await window.CloudStore.getRecordVersions();
          for(const key of futureResult.resolved){
            if(latestVersions[key])syncMeta.recordVersions[key]=latestVersions[key];
          }
        }
      }

      const completedDeleteKeys=new Set(completedDeletes.map(item=>`${item.type}:${item.clientId}`));
      const hasNewLocalChanges=Number(syncMeta.localRevision||0)!==syncRevision;
      const clean=conflicts.length===0&&!hasNewLocalChanges;
      if(clean&&mediaDeletes.length&&!choseCloud){
        await window.CloudStore.deleteMedia(mediaDeletes);
      }
      syncMeta={
        ...syncMeta,
        dirty:!clean,
        remoteChanged:Boolean(conflicts.length),
        pendingDeletes:(syncMeta.pendingDeletes||[]).filter(
          item=>!completedDeleteKeys.has(`${item.type}:${item.clientId}`)
        ),
      pendingMediaDeletes:clean?syncMeta.pendingMediaDeletes.filter(path=>!mediaDeletes.includes(path)):syncMeta.pendingMediaDeletes,
        conflicts,
        spaceVersion:nextSpaceVersion||syncMeta.spaceVersion,
        syncedRevision:syncRevision,
        lastSyncedAt:timestamp()
      };
      if(clean)localStorage.removeItem(PENDING_KEY);
      persistSyncMeta();
      storeLocalState(false);
      if(conflicts.length){
        toast(mergeFailures.length
          ?"部分进展或回应暂时无法合并，已保留本机内容，请稍后重试"
          :"检测到双方修改了同一条记录，请点击同步并选择保留哪个版本");
      }else if(clean){
        ignoreRemoteUntil=Math.max(ignoreRemoteUntil,Date.now()+15000);
        const pulled=await pullCloud(showMessage,true,"已同步");
        if(!pulled)updateSyncMeta({remoteChanged:true});
      }else if(showMessage){
        toast(hasNewLocalChanges
          ?"前一批记录已同步，刚刚的新修改仍等待下一次同步"
          :"本地修改已增量同步到云端");
      }
    }else{
      const remoteVersion=await window.CloudStore.getSpaceVersion();
      if(!syncMeta.remoteChanged&&syncMeta.spaceVersion&&remoteVersion===syncMeta.spaceVersion){
        if(showMessage)toast("已同步");
      }else{
        await pullCloud(showMessage,true,"已同步");
      }
    }
  }catch(error){
    storeLocalState(true);
    const message=String(error?.message||error||"未知错误");
    toast(message.includes("records_type_check")
      ?"同步失败：Supabase 尚未允许共享笔记，请运行本版本附带的修复 SQL"
      :`同步失败，本地记录仍保留：${message}`);
  }finally{
    syncInProgress=false;
    syncSpaceStatus();
  }
}
async function autoSync(){
  if(!window.CloudStore?.status().ready||syncInProgress)return;
  await syncCloud(false);
}
async function pullCloud(showMessage=false,force=false,successMessage=""){
  if(!window.CloudStore?.status().ready)return false;
  if(syncMeta.dirty&&!force){
    updateSyncMeta({remoteChanged:true});
    if(showMessage)toast("本机有待同步记录，云端内容没有覆盖本机");
    return false;
  }
  const pullRevision=Number(syncMeta.localRevision||0);
  const pullSequence=++cloudPullSequence;
  try{
    const remote=await window.CloudStore.loadState();
    if(pullSequence!==cloudPullSequence)return true;
    if(syncMeta.dirty||Number(syncMeta.localRevision||0)!==pullRevision){
      updateSyncMeta({remoteChanged:true});
      if(showMessage)toast("读取云端期间本机产生了新修改，已保留本机内容");
      return false;
    }
    if(remote){
      const versions=remote.__recordVersions||{};
      const spaceVersion=remote.__spaceVersion||"";
      delete remote.__recordVersions;
      delete remote.__spaceVersion;
      state=normalizeStateImages({...state,...restoreLocalThumbnails(remote)});
      setSyncBaseline(versions,spaceVersion);
      updateSyncMeta({
        remoteChanged:false,
        syncedRevision:Number(syncMeta.localRevision||0),
        recordHashes:syncMeta.recordHashes,
        recordVersions:syncMeta.recordVersions,
        spaceVersion:syncMeta.spaceVersion,
        conflicts:[],
        photoSchemaVersion:67,
        lastSyncedAt:timestamp()
      });
      storeLocalState(false);
      render();
      if(showMessage)toast(successMessage||"已同步");
      return true;
    }
    const emptySpaceVersion=await window.CloudStore.getSpaceVersion();
    setSyncBaseline({},emptySpaceVersion);
    updateSyncMeta({
      remoteChanged:false,
      syncedRevision:Number(syncMeta.localRevision||0),
      recordHashes:syncMeta.recordHashes,
      recordVersions:syncMeta.recordVersions,
      spaceVersion:syncMeta.spaceVersion,
      conflicts:[],
      lastSyncedAt:timestamp()
    });
    storeLocalState(false);
    if(showMessage)toast(successMessage||"已同步");
    return true;
  }catch(error){
    toast(`同步失败：${error.message}`);
    return false;
  }
}

function render(){
  if(cloudStatus.configured&&!cloudStatus.signedIn){
    document.querySelector("#content").replaceChildren();
    return;
  }
  const dueActivitiesChanged=ensureGoalDueActivities();
  const completedArchivesChanged=ensureCompletedGoalArchives();
  if(dueActivitiesChanged||completedArchivesChanged)save();
  if(route!=="home")homeActivityVisibleCount=HOME_ACTIVITY_BATCH_SIZE;
  const [title,eyebrow]=meta[route]||meta.home;
  document.querySelector("#title").textContent=title;
  document.querySelector("#eyebrow").textContent=route==="home"?todayHeading():eyebrow;
  document.querySelector("#content").innerHTML=({
    home:homePage,plans:plansPage,wishes:wishesPage,growth:growthPage,
    memories:memoriesPage,notes:notesPage,
    health:healthPage,finance:financePage,messages:messagesPage,more:morePage
  }[route]||homePage)();
  updatePrimaryAction();
  capGrowthProgressList();
  capMemoriesTimeline();
  capExpenseRecords();
  document.querySelectorAll("[data-route]").forEach(x=>x.classList.toggle("active",x.dataset.route===route));
  syncSpaceStatus();
  icons();
  hydrateVisibleMedia(document.querySelector("#content")).catch(()=>{});
}
function updatePrimaryAction(){
  const button=document.querySelector('[data-action="quick"], header [data-form]');
  if(!button)return;
  button.removeAttribute("data-form");
  button.dataset.action="quick";
  const icon=button.querySelector("[data-lucide]");
  const label=button.querySelector("span");
  if(icon)icon.setAttribute("data-lucide","plus");
  if(label)label.textContent="记一件事";
}

function metric(label,value,sub,icon,tone,target=""){
  const attrs=target?` role="button" tabindex="0" data-home-target="${target}"`:"";
  return `<article class="card metric ${target?"metric-link":""}"${attrs}><div class="metric-top"><span>${label}</span><i class="${tone}"><svg data-lucide="${icon}"></svg></i></div><strong>${value}</strong><small>${sub}</small></article>`;
}
function taskRow(t,actions=false){
  return `<div class="todo ${ownerCls(t.owner)} ${t.done?"done":""}">
    <button class="check" data-task="${t.id}" aria-label="${t.done?"恢复":"完成"}计划">${t.done?"✓":""}</button>
    <button class="todo-copy" type="button" data-edit-task="${t.id}"><span class="todo-title">${escapeHtml(t.title)}</span><small>${t.type==="月计划"?monthLabel(t.date.slice(0,7)):t.date} · ${escapeHtml(t.priority||"中")}优先级</small></button>
    ${actions?`<div class="row-actions"><button class="icon-btn compact" data-edit-task="${t.id}" title="编辑"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-task="${t.id}" title="删除"><i data-lucide="trash-2"></i></button></div>`:`<span class="chip ${ownerCls(t.owner)}">${owner(t.owner)}</span>`}
  </div>`;
}
function activity(icon,title,text,time,tone){
  return `<div class="activity"><i class="${tone}"><svg data-lucide="${icon}"></svg></i><div><strong>${title}</strong><p>${text}</p></div><time>${time}</time></div>`;
}
function homeActivityMarkup(events=lifeEvents()){
  const visible=events.slice(0,homeActivityVisibleCount);
  if(!visible.length)return '<div class="empty-inline">最近还没有新的生活记录。</div>';
  const loadMore=homeActivityVisibleCount<events.length
    ?'<div class="empty-inline home-activity-load">加载更早动态</div>'
    :"";
  return visible.map(item=>activity(item.icon,item.title,item.text,relativeDate(item.date),item.tone)).join("")+loadMore;
}
function renderHomeActivities(){
  const list=document.querySelector("[data-home-activity-list]");
  if(!list)return;
  list.innerHTML=homeActivityMarkup();
  icons();
}
function eventDate(value,fallback=""){
  const candidate=value||fallback;
  const date=new Date(candidate);
  return Number.isNaN(date.getTime())?new Date(`${String(candidate).slice(0,10)}T12:00:00+08:00`):date;
}
function activityExcerpt(value,maxLength=44){
  const text=String(value||"").trim();
  return text.length>maxLength?`${text.slice(0,maxLength)}…`:text;
}
function fullDateLabel(value){
  const match=String(value||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match?`${match[1]}年${Number(match[2])}月${Number(match[3])}日`:String(value||"");
}
function activityOwner(selectedOwner,createdBy){
  return owner(selectedOwner==="shared"&&["a","b"].includes(createdBy)?createdBy:selectedOwner);
}
function clearWishPlan(wish){
  if(wish.status!=="已完成"){
    wish.status=wish.previousStatus||({arrange:"商量中",long:"长期愿望"}[wish.group]||"刚刚许下");
    wish.group=wish.previousGroup||wish.group||"ready";
  }
  wish.plannedAt=null;
  wish.plannedTaskId=null;
  wish.previousStatus=null;
  wish.previousGroup=null;
}
function removePlannedTask(task){
  queueCloudDelete("task",task.id);
  state.tasks=state.tasks.filter(item=>item.id!==task.id);
  for(const wish of state.wishes||[]){
    if(wish.plannedTaskId===task.id||wish.id===task.sourceWishId){
      const remaining=state.tasks.find(item=>item.sourceWishId===wish.id);
      if(remaining)wish.plannedTaskId=remaining.id;
      else clearWishPlan(wish);
    }
  }
}
function recordAuthorKey(record){
  return Object.entries(cloudStatus.memberProfiles||{})
    .find(([,profile])=>profile.id===record.creatorId)?.[0]
    ||(["a","b"].includes(record.createdBy)?record.createdBy:"");
}
function goalActivityTone(goal){
  return {coralbar:"coral",bluebar:"blue",goldbar:"gold"}[goalTone(goal)]||"green";
}
function goalsInCreationOrder(goals=state.goals){
  const sourceOrder=new Map((state.goals||[]).map((goal,index)=>[goal.id,index]));
  return [...(goals||[])].sort((a,b)=>{
    const aTime=Date.parse(a.createdAt||a.activityCreatedAt||"");
    const bTime=Date.parse(b.createdAt||b.activityCreatedAt||"");
    if(Number.isFinite(aTime)&&Number.isFinite(bTime)&&aTime!==bTime)return aTime-bTime;
    if(Number.isFinite(aTime)!==Number.isFinite(bTime))return Number.isFinite(aTime)?1:-1;
    return (sourceOrder.get(a.id)??0)-(sourceOrder.get(b.id)??0);
  });
}
function goalCompletionActivity(goal){
  const target=Math.max(0,Number(goal.target||0));
  if(!target)return null;
  const records=[...(goal.records||[])].sort((a,b)=>
    eventDate(a.createdAt,a.date)-eventDate(b.createdAt,b.date)
  );
  if(!records.length)return null;
  if(goal.owner==="shared"){
    const finalProgress=goalMemberProgress(goal);
    if(finalProgress.a<target||finalProgress.b<target)return null;
    const additions={a:0,b:0};
    records.forEach(record=>{
      const participant=progressParticipant(goal,record.participant);
      const amount=Number(record.amount||0);
      if(participant==="shared"){
        additions.a+=amount;
        additions.b+=amount;
      }else additions[participant]+=amount;
    });
    const running={
      a:Math.max(0,finalProgress.a-additions.a),
      b:Math.max(0,finalProgress.b-additions.b)
    };
    if(running.a>=target&&running.b>=target)return null;
    for(const record of records){
      const participant=progressParticipant(goal,record.participant);
      const amount=Number(record.amount||0);
      if(participant==="shared"){
        running.a=Math.max(0,Math.min(target,running.a+amount));
        running.b=Math.max(0,Math.min(target,running.b+amount));
      }else running[participant]=Math.max(0,Math.min(target,running[participant]+amount));
      if(running.a>=target&&running.b>=target){
        return {
          date:eventDate(record.createdAt,record.date),
          icon:"badge-check",tone:"green",title:"两个人完成了目标",
          text:goal.title,memory:true
        };
      }
    }
    return null;
  }
  const finalProgress=Math.max(0,Number(goal.current||0));
  if(finalProgress<target)return null;
  const totalAdded=records.reduce((sum,record)=>sum+Number(record.amount||0),0);
  let running=Math.max(0,finalProgress-totalAdded);
  if(running>=target)return null;
  for(const record of records){
    running=Math.max(0,Math.min(target,running+Number(record.amount||0)));
    if(running>=target){
      return {
        date:eventDate(record.createdAt,record.date),
        icon:"badge-check",tone:"green",title:`${owner(goal.owner)}完成了目标`,
        text:goal.title,memory:true
      };
    }
  }
  return null;
}
function goalIsComplete(goal){
  const target=Math.max(0,Number(goal.target||0));
  if(!target)return false;
  if(goal?.owner==="shared"){
    const progress=goalMemberProgress(goal);
    return progress.a>=target&&progress.b>=target;
  }
  return Number(goal?.current||0)>=target;
}
function goalDueDayDifference(goal,dateValue=today()){
  if(!goal?.end)return null;
  const dueDate=dateFromLocal(goal.end);
  const currentDate=dateFromLocal(dateValue);
  if(Number.isNaN(dueDate.getTime())||Number.isNaN(currentDate.getTime()))return null;
  return Math.round((dueDate-currentDate)/86400000);
}
function goalDueStatus(goal){
  if(goal?.archivedAt)return "";
  const days=goalDueDayDifference(goal);
  if(days===0)return "今天到期";
  if(days>0&&days<=3)return `${days}天后到期`;
  if(days<0)return `已到期 ${Math.abs(days)} 天`;
  return "";
}
function goalDueActivityTitle(goal,kind){
  const timing=kind==="three-days"?"3天后到期":"今天到期";
  return goal.owner==="shared"
    ?`一个共同目标${timing}`
    :`${owner(goal.owner)}的目标${timing}`;
}
function ensureGoalDueActivities(){
  let changed=false;
  for(const goal of state.goals||[]){
    if(goal.archivedAt||goalIsComplete(goal))continue;
    const days=goalDueDayDifference(goal);
    const kind=days===3?"three-days":days===0?"due-today":"";
    if(!kind)continue;
    goal.dueActivities=Array.isArray(goal.dueActivities)?goal.dueActivities:[];
    const activityId=`${goal.end}:${kind}`;
    if(goal.dueActivities.some(item=>item.id===activityId))continue;
    goal.dueActivities.push({
      id:activityId,
      dueDate:goal.end,
      kind,
      createdAt:timestamp(),
      title:goalDueActivityTitle(goal,kind),
      text:goal.title
    });
    changed=true;
  }
  return changed;
}
function goalArchiveDate(goal,fallback=today()){
  const latest=[...(goal?.records||[])].sort((a,b)=>
    String(b.createdAt||b.date||"").localeCompare(String(a.createdAt||a.date||""))
  )[0];
  return latest?.date||String(latest?.createdAt||"").slice(0,10)||fallback;
}
function archiveGoal(goal,reason="ended",dateValue=today()){
  if(!goal)return false;
  let changed=false;
  const archivedAt=goal.archivedAt||timestamp();
  const archivedDate=goal.archivedDate||dateValue||today();
  if(!goal.archivedAt){
    Object.assign(goal,{archivedAt,archivedDate,archiveReason:reason});
    delete goal.autoArchiveDismissed;
    changed=true;
  }
  const memoryId=`growth-archive-${goal.id}`;
  if(!(state.memories||[]).some(memory=>memory.id===memoryId||memory.sourceGoalId===goal.id)){
    syncMeta.pendingDeletes=(syncMeta.pendingDeletes||[]).filter(
      item=>!(item.type==="memory"&&item.clientId===memoryId)
    );
    state.memories=state.memories||[];
    state.memories.unshift({
      id:memoryId,
      kind:"growth_archive",
      sourceGoalId:goal.id,
      title:goal.title,
      date:archivedDate,
      text:reason==="completed"
        ?(goal.owner==="shared"?"两个人一起完成了这个目标":`${owner(goal.owner)}完成了这个目标`)
        :"这个目标在这里告一段落",
      media:[],
      archiveReason:reason,
      createdAt:archivedAt,
      createdBy:currentOwnerKey(),
      visibility:goal.visibility||"shared"
    });
    changed=true;
  }
  return changed;
}
function confirmCompletedGoalArchive(goal){
  if(!goal||goal.archivedAt||!goalIsComplete(goal))return false;
  if(!confirm(`目标“${goal.title}”已完成，是否归档到生活回忆？`))return false;
  return archiveGoal(goal,"completed",goalArchiveDate(goal));
}
function ensureCompletedGoalArchives(){
  let changed=false;
  for(const goal of state.goals||[]){
    if(goal.archivedAt){
      changed=archiveGoal(
        goal,
        goal.archiveReason||"completed",
        goal.archivedDate||goalArchiveDate(goal)
      )||changed;
    }
  }
  return changed;
}
function lifeEvents(){
  const events=[];
  (state.tasks||[]).filter(item=>item.done).forEach(item=>events.push({
    date:eventDate(item.completedAt,item.date),
    icon:"calendar-check-2",tone:"green",title:"完成计划",text:item.title,
    memory:true
  }));
  (state.wishes||[]).filter(item=>item.status==="已完成").forEach(item=>events.push({
    date:eventDate(item.completedAt,item.date),
    icon:"sparkles",tone:"coral",title:"实现愿望",text:item.title,
    memory:true
  }));
  (state.wishes||[]).filter(item=>item.plannedAt).forEach(item=>events.push({
    date:eventDate(item.plannedAt,item.date),
    icon:"calendar-plus",tone:"green",title:"愿望有了新进展",
    text:`“${item.title}”的愿望列入计划`,
    memory:false
  }));
  (state.wishes||[]).filter(item=>item.activityCreatedAt).forEach(item=>events.push({
    date:eventDate(item.activityCreatedAt),
    icon:"sparkles",tone:"coral",title:`${activityOwner(item.owner,item.createdBy)}许下了一个心愿`,
    text:item.title,memory:false
  }));
  (state.goals||[]).filter(item=>item.activityCreatedAt).forEach(item=>events.push({
    date:eventDate(item.activityCreatedAt),
    icon:"sprout",tone:"green",title:`${activityOwner(item.owner,item.createdBy)}建立了一个目标`,
    text:item.title,memory:false
  }));
  (state.goals||[]).forEach(goal=>(goal.dueActivities||[]).forEach(item=>events.push({
    date:eventDate(item.createdAt),
    icon:"alarm-clock",tone:"coral",
    title:item.title||goalDueActivityTitle(goal,item.kind),
    text:item.text||goal.title,memory:false
  })));
  (state.goals||[]).forEach(goal=>(goal.records||[]).forEach(record=>events.push({
    date:eventDate(record.createdAt,record.date),
    icon:catIcon(goal.category),tone:goalActivityTone(goal),
    title:`${goal.owner==="shared"?owner(progressParticipant(goal,record.participant)):owner(goal.owner)}推进${goalCategoryLabel(goal)}目标`,
    text:`${goal.title} · +${record.amount}${goal.unit}`,
    memory:true
  })));
  (state.goals||[]).forEach(goal=>{
    const completion=goalCompletionActivity(goal);
    if(completion)events.push(completion);
  });
  (state.messages||[]).forEach(item=>events.push({
    date:eventDate(item.createdAt),
    icon:"message-circle",tone:"gold",title:`${owner(item.author)}留下了一句话`,text:item.text,
    memory:false
  }));
  (state.messages||[]).forEach(item=>(item.replies||[]).forEach(reply=>events.push({
    date:eventDate(reply.createdAt,reply.date),
    icon:"message-circle-reply",tone:"gold",
    title:`${owner(reply.author)}回复了${owner(item.author)}的留言`,
    text:activityExcerpt(reply.text),memory:false
  })));
  (state.futureLetters||[]).filter(letter=>letter.createdAt).forEach(letter=>events.push({
    date:eventDate(letter.createdAt),
    icon:"mail-plus",tone:"blue",title:`${owner(letter.author)}写下了一封信`,
    text:`将在${fullDateLabel(letter.openDate)}打开`,memory:false
  }));
  const existingLetterIds=new Set((state.futureLetters||[]).map(letter=>letter.id));
  const openedLetterIds=new Set();
  (state.futureOpenEvents||[])
    .filter(event=>{
      if(!existingLetterIds.has(event.letterId)||openedLetterIds.has(event.letterId))return false;
      openedLetterIds.add(event.letterId);
      return true;
    })
    .forEach(event=>events.push({
      date:eventDate(event.openedAt),
      icon:"mail-open",tone:"coral",title:"一封写给未来的信被打开了",
      text:`来自${owner(event.author)}`,memory:false
    }));
  const expenseMonths=new Map();
  (state.expenses||[]).filter(item=>item.createdAt).forEach(item=>{
    const current=expenseMonths.get(item.month);
    if(!current||eventDate(item.createdAt)<eventDate(current.createdAt))expenseMonths.set(item.month,item);
  });
  expenseMonths.forEach((item,month)=>events.push({
    date:eventDate(item.createdAt,`${month}-01`),
    icon:"wallet-cards",tone:"green",
    title:`${owner(item.owner)}完成了${monthLabel(month)}生活记账`,
    text:"这个月的生活有了记录",memory:false
  }));
  (state.sleepReports||[]).filter(report=>report.activityCreatedAt).forEach(report=>events.push({
    date:eventDate(report.activityCreatedAt,`${report.month}-01`),
    icon:"moon-star",tone:"blue",
    title:`${owner(report.owner||"a")}完成了${monthLabel(report.month)}睡眠月报`,
    text:"这个月的作息有了记录",memory:false
  }));
  (state.memories||[])
    .filter(memory=>memory.kind!=="growth_archive"||memory.archiveReason==="ended")
    .forEach(memory=>events.push({
    date:eventDate(memory.createdAt,memory.date),
    icon:memory.kind==="growth_archive"?"archive":"images",
    tone:memory.kind==="growth_archive"?"green":"coral",
    title:memory.kind==="growth_archive"
      ?`${owner(memory.createdBy||"a")}结束了一个成长目标`
      :`${owner(memory.createdBy||"a")}记下了一段回忆`,
    text:memory.title,memory:false
  }));
  (state.notes||[]).forEach(note=>events.push({
    date:eventDate(note.createdAt),
    icon:"notebook-pen",tone:"gold",
    title:`${recordAuthorKey(note)?owner(recordAuthorKey(note)):""}新建了一篇共享笔记`,
    text:note.title,memory:false
  }));
  uniqueHomePhotos([state.homePhoto,...(state.homePhotos||[])])
    .filter(photo=>(photo.path||photo.createdAt)&&!photo.sourceMemoryId)
    .forEach(photo=>events.push({
      date:eventDate(photo.createdAt,photo.date),
      icon:photo.kind==="video"?"video":"image-plus",tone:"coral",
      title:photo.createdBy
        ?`${owner(photo.createdBy)}${photo.kind==="video"?"新增了一段视频":"新增一张照片"}`
        :(photo.kind==="video"?"新增了一段视频":"新增一张照片"),
      text:photo.title||photo.caption||"把这一刻放进了我们的相册",
      memory:false
    }));
  return events.sort((a,b)=>b.date-a.date);
}
function relativeDate(date){
  const value=date instanceof Date?date:new Date(date);
  if(Number.isNaN(value.getTime()))return "";
  const now=new Date();
  const elapsed=now-value;
  const time=`${String(value.getHours()).padStart(2,"0")}:${String(value.getMinutes()).padStart(2,"0")}`;
  if(elapsed>=0&&elapsed<5*60000)return "刚刚";
  if(elapsed>=0&&elapsed<60*60000)return `${Math.max(5,Math.floor(elapsed/60000))} 分钟前`;
  const todayStart=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const valueStart=new Date(value.getFullYear(),value.getMonth(),value.getDate());
  const dayDiff=Math.round((todayStart-valueStart)/86400000);
  if(dayDiff===0)return `今天 ${time}`;
  if(dayDiff===1)return `昨天 ${time}`;
  if(dayDiff>=7){
    if(value.getFullYear()===now.getFullYear())return `${value.getMonth()+1}月${value.getDate()}日`;
    return `${value.getFullYear()}年${value.getMonth()+1}月${value.getDate()}日`;
  }
  const monday=startOfWeek(todayStart);
  const previousMonday=new Date(monday);
  previousMonday.setDate(monday.getDate()-7);
  const weekday=`周${"日一二三四五六"[value.getDay()]}`;
  if(valueStart>=monday)return `${weekday} ${time}`;
  if(valueStart>=previousMonday)return `上${weekday} ${time}`;
  if(value.getFullYear()===now.getFullYear())return `${value.getMonth()+1}月${value.getDate()}日`;
  return `${value.getFullYear()}年${value.getMonth()+1}月${value.getDate()}日`;
}
function memoriesTimeline(){
  const events=[...(state.memories||[])].sort((a,b)=>
    String(b.date||"").localeCompare(String(a.date||""))||String(b.createdAt||"").localeCompare(String(a.createdAt||""))
  );
  return events.length
    ?`<div class="memories-scroll"><div class="timeline">${events.map(item=>`<div class="timeline-item"><time>${escapeHtml(item.date)}</time><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.place||item.text||"")}</p></div>`).join("")}</div></div>`
    :`<div class="empty-inline memories-scroll">还没有记下生活回忆。</div>`;
}
function progressRow(g){
  if(g.owner==="shared"){
    const progress=goalMemberProgress(g);
    return `<div class="progress shared-progress"><label><strong>${escapeHtml(goalCategoryLabel(g))}</strong><small>月 ${progress.a} · 亮 ${progress.b}</small></label>${duoProgressTrack(g,"home")}<b class="home-goal-target"><small>目标&nbsp;</small><span>${g.target}</span><small>&nbsp;${escapeHtml(g.unit)}</small></b></div>`;
  }
  return `<div class="progress"><label><strong>${escapeHtml(goalCategoryLabel(g))}</strong><small>${owner(g.owner)} · ${g.current}/${g.target}${escapeHtml(g.unit)}</small></label>${singleProgressTrack(g,"home")}<b>${percent(g)}%</b></div>`;
}

function photoKey(photo){
  return photo.id||photo.path||photo.url;
}
function uniqueHomePhotos(photos){
  const seen=new Set();
  return (photos||[]).filter(photo=>{
    const key=photoKey(photo);
    if(!key||seen.has(key))return false;
    seen.add(key);
    return true;
  });
}
function orderedHomePhotos(photos){
  return uniqueHomePhotos(photos).sort((a,b)=>{
    const dateCompare=String(b.date||"").localeCompare(String(a.date||""));
    if(dateCompare)return dateCompare;
    return String(b.createdAt||"").localeCompare(String(a.createdAt||""));
  });
}
function cachedSource(localUrl,path,remoteUrl,fallback=EMPTY_IMAGE){
  return localUrl||remoteUrl||fallback;
}
function cacheAttributes(path,remoteUrl){
  if(!path)return "";
  return ` data-cache-path="${escapeHtml(path)}"${remoteUrl?` data-cache-url="${escapeHtml(remoteUrl)}"`:""}`;
}

function homePage(){
  const month=today().slice(0,7);
  const previousMonth=shiftMonth(month,-1);
  const currentSleep=sleepReportFor(month,currentOwnerKey());
  const previousSleep=sleepReportFor(previousMonth,currentOwnerKey());
  const monthTasks=state.tasks.filter(item=>item.date?.startsWith(month));
  const done=monthTasks.filter(item=>item.done).length;
  const previousExpenses=state.expenses.filter(item=>item.month===previousMonth);
  const spending=previousExpenses.reduce((sum,item)=>sum+Number(item.amount),0);
  const sharedPreviousSpending=previousExpenses.filter(item=>item.scope==="共同支出").reduce((sum,item)=>sum+Number(item.amount),0);
  const monthExpenses=state.expenses.filter(item=>item.month===month);
  const sharedSpending=monthExpenses.filter(item=>item.scope==="共同支出").reduce((sum,item)=>sum+Number(item.amount),0);
  const events=lifeEvents();
  const openTodayTasks=sortPlans(state.tasks.filter(item=>!item.done&&item.date===today()));
  const currentWeekStart=localDateString(startOfWeek(new Date()));
  const currentWeekEnd=localDateString(addDays(startOfWeek(new Date()),6));
  const openWeekTasks=sortPlans(state.tasks.filter(item=>
    !item.done
    &&item.type!=="月计划"
    &&item.date>=currentWeekStart
    &&item.date<=currentWeekEnd
  ));
  const newWishes=state.wishes.filter(item=>String(item.createdAt||item.date).slice(0,7)===month).length;
  const newMemories=(state.memories||[]).filter(item=>String(item.createdAt||item.date).slice(0,7)===month).length;
  const photo=state.homePhoto||demo.homePhoto;
  const photos=uniqueHomePhotos([photo,...(state.homePhotos||[])]);
  const photoThumbPath=photo.thumbPath||photo.path||"";
  const photoThumbUrl=photo.thumbUrl||photo.url||"";
  const photoSrc=cachedSource(photo.localThumbUrl,photoThumbPath,photoThumbUrl,"./assets/images/home-photo.jpg");
  const orderedGoals=goalsInCreationOrder(state.goals.filter(goal=>!goal.archivedAt));
  const homeProgressCard=`<article class="card pad clickable-card home-progress-card" data-route="growth"><div class="card-head"><div><h2>正在坚持</h2><p>年度目标的实际完成进度</p></div></div><div class="progress-list">${orderedGoals.map(progressRow).join("")}</div></article>`;
  return `<section class="grid g4 home-hero-row">
    <article class="card hero span3"><button class="hero-quote-edit" data-quote-settings title="设置首页名言" aria-label="设置首页名言"><i data-lucide="pencil"></i></button><div><p class="kicker">月 × 亮 · 我们的第 ${days()} 天</p><h2>${escapeHtml(homeQuote())}</h2><p>把想做的事、正在坚持的目标和那些普通却重要的瞬间，都慢慢留在这里。</p><div class="hero-stats"><button data-home-target="plans-week"><strong>${state.tasks.filter(t=>!t.done).length}</strong><small>正在进行</small></button><button data-home-target="wishes"><strong>${state.wishes.length}</strong><small>共同愿望</small></button><button data-home-target="growth"><strong>${state.goals.reduce((s,g)=>s+g.records.length,0)}</strong><small>成长记录</small></button></div></div></article>
    <article class="card photo"><button class="photo-edit" data-form="homePhoto" title="更换首页照片"><i data-lucide="pencil"></i></button><button class="photo-main" type="button" data-home-album><img src="${escapeHtml(photoSrc)}"${cacheAttributes(photoThumbPath,photoThumbUrl)} alt="最近的共同照片" decoding="async"><span class="photo-open"><i data-lucide="images"></i>相册 ${photos.length}</span></button><div class="caption"><strong>${escapeHtml(photo.title||"我们的照片")}</strong><small>${escapeHtml(photo.caption||"共同生活")} · ${escapeHtml(photo.date||"")}</small></div></article>
  </section>
  <section class="grid g3 home-lists-row" style="margin-top:16px">
    <article class="card pad span2 home-list-card"><div class="card-head"><div><h2>待办速览</h2><p>近期需要处理的事情</p></div><button class="btn outline small-btn" data-form="task"><i data-lucide="plus"></i>新增</button></div><div class="todo-list fixed-scroll-list">${openWeekTasks.map(item=>taskRow(item,true)).join("")||'<div class="empty-inline">本周没有待办。</div>'}</div></article>
    <article class="card pad home-list-card"><div class="card-head"><div><h2>最近发生</h2><p>两个人共同留下的动态</p></div></div><div class="activity-list fixed-scroll-list" data-home-activity-list>${homeActivityMarkup(events)}</div></article>
  </section>
  <section class="home-mobile-progress">${homeProgressCard}</section>
  <section class="grid g4" style="margin-top:16px">${metric("今日待办",openTodayTasks.length,"查看今天尚未完成的计划","check-circle-2","coral","plans-week")}${metric("本月完成",`${done}/${monthTasks.length}`,`已完成 ${done} 件`,"calendar-check-2","green","plans-month")}${metric("上月睡眠",previousSleep?`${previousSleep.duration}h`:"--",previousSleep?`${previousSleep.bedtime} 入睡`:"上月尚未填写","moon-star","blue","health")}${metric("上月支出",money(spending),spending?`共同支出占 ${Math.round(sharedPreviousSpending/spending*100)}%`:"上月尚未记录","wallet-cards","gold","finance-previous")}</section>
  <section class="grid g2 home-bottom-row" style="margin-top:16px">
    ${homeProgressCard}
    <article class="card pad"><div class="card-head"><div><h2>这个月的我们</h2><p>一眼看见生活状态</p></div></div><div class="grid g2"><button class="summary home-summary-link" data-home-target="wishes"><span>新增愿望</span><strong>${newWishes} 个</strong></button><button class="summary home-summary-link" data-home-target="memories"><span>新增回忆</span><strong>${newMemories} 条</strong></button><button class="summary home-summary-link" data-home-target="health-current"><span>平均睡眠</span><strong>${currentSleep?.duration??"--"} 小时</strong></button><button class="summary home-summary-link" data-home-target="finance-current"><span>共同支出</span><strong>${money(sharedSpending)}</strong></button></div></article>
  </section>`;
}

function plansPage(){
  const tasks=filteredPlanTasks();
  const main={
    week:weekPlanView,
    month:monthPlanView,
    year:yearPlanView,
    list:planTable
  }[planView](tasks);
  return `<div class="plans-controls"><div class="segments">${[["week","周"],["month","月"],["year","年"],["list","清单"]].map(([v,l])=>`<button class="${planView===v?"active":""}" data-plan-view="${v}">${l}</button>`).join("")}</div>
    <div class="filters plan-filters">${[["all","全部"],["shared","共同计划"],["a","月的计划"],["b","亮的计划"]].map(([value,label])=>`<button class="filter ${planFilter===value?"active":""}" data-plan-filter="${value}">${label}</button>`).join("")}</div>
    <button class="btn primary plan-add-button" data-form="task"><i data-lucide="plus"></i>新增计划</button></div>${main}`;
}
function filteredPlanTasks(){
  return state.tasks.filter(item=>planFilter==="all"||item.owner===planFilter);
}
function planNavigator(label,unit){
  return `<div class="view-navigator"><button class="icon-btn compact" data-plan-shift="-1" data-plan-unit="${unit}" title="上一个"><i data-lucide="chevron-left"></i></button><strong>${label}</strong><button class="icon-btn compact" data-plan-shift="1" data-plan-unit="${unit}" title="下一个"><i data-lucide="chevron-right"></i></button><button class="text-button" data-plan-current="${unit}">回到当前</button></div>`;
}
function planItem(t){
  return `<div class="plan ${ownerCls(t.owner)} ${t.done?"done":""}">
    <button class="mini-check" data-task="${t.id}" aria-label="${t.done?"恢复":"完成"}计划">${t.done?"✓":""}</button>
    <button class="plan-copy" data-edit-task="${t.id}"><strong>${escapeHtml(t.title)}</strong><small>${owner(t.owner)} · ${escapeHtml(t.priority||"中")}优先级</small></button>
  </div>`;
}
function weekPlanView(tasks){
  const daysData=Array.from({length:7},(_,index)=>{
    const date=addDays(planWeekStart,index);
    return {name:["周一","周二","周三","周四","周五","周六","周日"][index],number:String(date.getDate()),value:localDateString(date)};
  });
  const end=daysData[daysData.length-1].value;
  return `${planNavigator(`${planWeekStart.getFullYear()}年${planWeekStart.getMonth()+1}月${planWeekStart.getDate()}日 - ${Number(end.slice(5,7))}月${Number(end.slice(8,10))}日`,"week")}
    <article class="card calendar"><div class="week">${daysData.map(date=>`<div class="day ${date.value===today()?"today":""}"><div class="day-head"><span>${date.name}</span><strong>${date.number}</strong></div>${sortPlans(tasks.filter(item=>item.type!=="月计划"&&item.date===date.value)).map(planItem).join("")||'<div class="day-empty">暂无计划</div>'}</div>`).join("")}</div></article>`;
}
function monthPlanView(tasks){
  const [year,month]=planMonth.split("-").map(Number);
  const first=new Date(year,month-1,1);
  const start=addDays(first,-((first.getDay()+6)%7));
  const cells=Array.from({length:42},(_,index)=>{
    const date=addDays(start,index);
    const value=localDateString(date);
    const items=sortPlans(tasks.filter(item=>item.type!=="月计划"&&item.date===value));
    return `<div class="month-day ${date.getMonth()!==month-1?"outside":""} ${value===today()?"today":""}"><strong>${date.getDate()}</strong><div>${items.map(planItem).join("")}</div></div>`;
  }).join("");
  return `${planNavigator(`${year}年${month}月`,"month")}<article class="card month-calendar"><div class="month-week">${["一","二","三","四","五","六","日"].map(day=>`<span>${day}</span>`).join("")}</div><div class="month-grid">${cells}</div></article>`;
}
function yearPlanView(tasks){
  const yearTasks=tasks.filter(item=>item.type==="月计划"&&Number(item.date?.slice(0,4))===planYear);
  return `${planNavigator(`${planYear}年`,"year")}<section class="year-grid">${Array.from({length:12},(_,index)=>{
    const month=String(index+1).padStart(2,"0");
    const items=sortPlans(yearTasks.filter(item=>item.date?.slice(5,7)===month));
    return `<article class="card year-month"><h2>${index+1}月</h2><div>${items.map(planItem).join("")||'<span class="day-empty">暂无计划</span>'}</div></article>`;
  }).join("")}</section>`;
}
function planTable(tasks){
  const year=planYear;
  return `${planNavigator(`${year}年计划统计`,"year")}<article class="card pad"><div class="plan-month-summary">${Array.from({length:12},(_,index)=>{
    const month=`${year}-${String(index+1).padStart(2,"0")}`;
    const count=tasks.filter(item=>item.date?.slice(0,7)===month).length;
    return `<button class="summary plan-month-button ${count?"":"is-empty"}" data-plan-month-jump="${month}"><span>${index+1}月</span><strong>${count?`${count} 项`:"暂无"}</strong></button>`;
  }).join("")}</div></article>`;
}

function wishesPage(){
  const visible=state.wishes.filter(item=>{
    if(wishFilter==="mine")return item.owner===currentOwnerKey();
    if(wishFilter==="shared")return item.owner==="shared";
    return true;
  }).sort((a,b)=>Number(b.sortOrder||0)-Number(a.sortOrder||0)||(a.id||"").localeCompare(b.id||""));
  const w=visible.find(item=>item.id===state.selectedWish)||visible[0];
  const wThumbPath=w?(w.thumbPath||w.coverPath||""):"";
  const wThumbUrl=w?(w.thumb||w.cover||""):"";
  const wThumbSource=w?cachedSource(w.localThumbUrl,wThumbPath,wThumbUrl,""):"";
  const group=(key,title,desc,icon,done=false)=>{
    const items=visible.filter(item=>done?item.status==="已完成":item.group===key&&item.status!=="已完成");
    return `<div class="wish-section ${done?"completed":""}"><h2>${title}</h2><p>${desc}</p><div class="wish-cloud">${items.map(item=>`<span class="wish-item"><button class="wish-pill ${done?"done":""}" data-wish="${item.id}"><i data-lucide="${icon}"></i>${escapeHtml(item.title)}</button></span>`).join("")||"<span>这里暂时空着</span>"}</div></div>`;
  };
  return `<div class="toolbar wishes-toolbar"><div class="filters">${[["all","全部愿望"],["shared","共同提出"],["mine","我提出的"]].map(([value,label])=>`<button class="filter ${wishFilter===value?"active":""}" data-wish-filter="${value}">${label}</button>`).join("")}</div><button class="btn primary" data-form="wish"><i data-lucide="plus"></i>许个愿望</button></div>
    ${w?`<article class="card wish-detail ${w.status==="已完成"?"is-complete":""}"><button class="wish-cover" type="button" data-lightbox="${escapeHtml(w.cover||"")}" data-lightbox-path="${escapeHtml(w.coverPath||"")}"${cacheAttributes(wThumbPath,wThumbUrl)} ${wThumbSource?`style="background-image:url('${escapeHtml(wThumbSource)}')"`:""} aria-label="查看愿望封面大图"></button><div class="wish-info"><span class="chip ${w.status==="已完成"?"done-chip":"shared"}">${escapeHtml(w.status)}</span><h2>${escapeHtml(w.title)}</h2><p>${w.status==="已完成"?"这个愿望已经成为共同回忆，也会一直收藏在我们走过的时光里。":"愿望不需要一开始就变成任务。先记录下来，等两个人都有时间和心情，再把它安排进计划。"}</p><div class="detail-grid"><div><span>提出人</span><strong>${owner(w.owner)}</strong></div><div><span>预计时间</span><strong>${escapeHtml(w.date)}</strong></div><div><span>大致预算</span><strong>${money(w.budget)}</strong></div></div><div class="wish-detail-actions"><button class="btn ${w.status==="已完成"?"success":"primary"}" data-toggle-wish="${w.id}"><i data-lucide="${w.status==="已完成"?"rotate-ccw":"party-popper"}"></i>${w.status==="已完成"?"取消实现":"实现愿望"}</button>${w.status!=="已完成"?(w.plannedAt?`<button class="btn ghost" data-unplan-wish="${w.id}"><i data-lucide="calendar-x"></i>取消列入计划</button>`:`<button class="btn ghost" data-plan-wish="${w.id}"><i data-lucide="calendar-plus"></i>列入计划</button>`):""}<button class="btn outline" data-edit-wish="${w.id}"><i data-lucide="pencil"></i>编辑</button><button class="btn danger-ghost" data-delete-wish="${w.id}"><i data-lucide="trash-2"></i>删除</button></div></div></article>`:`<article class="card empty-state"><i data-lucide="sparkles"></i><h2>当前分类还是空的</h2><p>可以切换分类，或者许下一个新愿望。</p><button class="btn primary" data-form="wish"><i data-lucide="plus"></i>许个愿望</button></article>`}
    ${group("ready","随时可以做","不用准备太久，找个合适的日子就出发","zap")}${group("arrange","需要安排","需要确认时间、预算或提前预约","calendar-clock")}${group("long","长期愿望","不急着完成，但值得一直记着","telescope")}${group("done","已实现的愿望","完成的愿望会保留在这里","circle-check-big",true)}`;
}

function progressImagesMarkup(record){
  if(!(record.images||[]).length)return "";
  return `<div class="progress-images">${record.images.map((image,index)=>{
    const thumbPath=image.thumbPath||image.path||"";
    const thumbUrl=image.thumbUrl||image.url||"";
    return `<button type="button" data-lightbox="${escapeHtml(image.url||"")}" data-lightbox-path="${escapeHtml(image.path||"")}" aria-label="查看进展照片 ${index+1}"><img src="${escapeHtml(cachedSource(image.localThumbUrl,thumbPath,thumbUrl))}"${cacheAttributes(thumbPath,thumbUrl)} alt="进展照片"></button>`;
  }).join("")}</div>`;
}
function growthPage(){
  const goals=goalsInCreationOrder(state.goals.filter(goal=>{
    if(goal.archivedAt)return false;
    if(goalFilter==="mine")return goal.owner===currentOwnerKey();
    if(goalFilter==="shared")return goal.owner==="shared";
    return true;
  }));
  return `<div class="toolbar growth-toolbar"><div class="filters">${[["all","全部目标"],["mine","我的目标"],["shared","共同目标"]].map(([value,label])=>`<button class="filter ${goalFilter===value?"active":""}" data-goal-filter="${value}">${label}</button>`).join("")}</div><div class="growth-actions"><button class="btn outline" data-form="progress"><i data-lucide="plus"></i>记录进展</button><button class="btn primary" data-form="goal"><i data-lucide="target"></i>新目标</button></div></div>
  <section class="goal-grid">${goals.map(goalCard).join("")||'<article class="card empty-state"><i data-lucide="target"></i><h2>当前分类还没有目标</h2><p>可以切换筛选，或者建立一个新目标。</p><button class="btn primary" data-form="goal"><i data-lucide="plus"></i>新目标</button></article>'}</section>
  <article class="card pad" style="margin-top:16px"><div class="card-head"><div><h2>年度目标甘特图</h2><p>计划周期、实际进度和阶段节点</p></div><div class="gantt-year-switch"><button class="icon-btn compact" data-gantt-shift="-1" title="上一年"><i data-lucide="chevron-left"></i></button><strong>${ganttYear}年</strong><button class="icon-btn compact" data-gantt-shift="1" title="下一年"><i data-lucide="chevron-right"></i></button></div></div>${gantt(goals)}</article>
  <article class="card pad growth-progress-card" style="margin-top:16px"><div class="card-head"><div><h2>最近进展记录</h2><p>每次推进都会留下过程</p></div></div><div class="timeline growth-progress-list">${goals.flatMap(g=>g.records.map(r=>({...r,title:g.title,unit:g.unit,goalId:g.id,goalOwner:g.owner}))).sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<div class="timeline-item progress-entry"><div><time>${r.date}</time><strong>${owner(r.goalOwner==="shared"?progressParticipant({owner:"shared"},r.participant):r.goalOwner)} · ${escapeHtml(r.title)} · +${r.amount}${escapeHtml(r.unit)}</strong><p>${escapeHtml(r.note||"")}</p>${progressImagesMarkup(r)}</div><div class="row-actions"><button class="icon-btn compact" data-edit-progress="${r.goalId}:${r.id}" title="编辑进展"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-progress="${r.goalId}:${r.id}" title="删除进展"><i data-lucide="trash-2"></i></button></div></div>`).join("")||'<div class="empty-inline">当前分类还没有进展记录。</div>'}</div></article>`;
}
function capGrowthProgressList(){
  const list=document.querySelector(".growth-progress-list");
  if(!list)return;
  const items=[...list.querySelectorAll(".timeline-item")];
  if(items.length<=5)return;
  const fifth=items[4];
  list.style.maxHeight=`${Math.ceil(fifth.offsetTop+fifth.offsetHeight)}px`;
  list.classList.add("is-scrollable");
}
function capMemoriesTimeline(){
  const list=document.querySelector(".memories-scroll .timeline");
  if(!list)return;
  const card=list.closest(".memories-card");
  const items=[...list.querySelectorAll(".timeline-item")];
  list.style.maxHeight="";
  list.style.overflowY="";
  list.classList.remove("is-scrollable");
  if(card){
    card.style.height="auto";
    card.style.minHeight="0";
    card.style.maxHeight="none";
  }
  if(items.length<=5)return;
  const fifth=items[4];
  list.style.maxHeight=`${Math.ceil(fifth.offsetTop+fifth.offsetHeight)}px`;
  list.style.overflowY="auto";
  list.classList.add("is-scrollable");
}
function capExpenseRecords(){
  const card=document.querySelector(".expense-record-card");
  const list=card?.querySelector(".expense-list");
  if(!card||!list||!matchMedia("(max-width: 680px)").matches)return;
  const items=[...list.querySelectorAll(".expense-row")];
  card.style.height="auto";
  list.style.maxHeight="";
  list.style.overflowY="";
  list.classList.remove("is-scrollable");
  if(items.length<=5)return;
  const fifth=items[4];
  list.style.maxHeight=`${Math.ceil(fifth.offsetTop+fifth.offsetHeight)}px`;
  list.style.overflowY="auto";
  list.classList.add("is-scrollable");
}
function goalCard(g){
  const latest=[...(g.records||[])].sort((a,b)=>
    String(b.createdAt||b.date).localeCompare(String(a.createdAt||a.date))
  )[0];
  const latestOwner=latest?owner(progressParticipant(g,latest.participant)):"";
  const latestSummary=latest?(latest.note?.trim()||`${latestOwner} · +${latest.amount}${g.unit}`):"暂无记录";
  const tone=goalTone(g);
  const iconTone=tone==="coralbar"?"coral":tone==="bluebar"?"blue":tone==="goldbar"?"gold":"green";
  const progress=g.owner==="shared"
    ?`<div class="goal-duo-heading"><strong>${escapeHtml(goalMemberStatus(g))}</strong></div>${duoProgressTrack(g,"detail")}`
    :`<div class="goal-duo-heading goal-single-heading"><strong>${escapeHtml(singleGoalStatus(g))}</strong></div><div class="goal-number"><strong>${g.current}<small> / ${g.target}${escapeHtml(g.unit)}</small></strong><span>${percent(g)}%</span></div>${singleProgressTrack(g,"detail")}`;
  const dueStatus=goalDueStatus(g);
  return `<article class="card goal"><div class="goal-top"><i class="goal-icon ${iconTone}"><svg data-lucide="${catIcon(g.category)}"></svg></i>${dueStatus?`<span class="goal-due-status">${escapeHtml(dueStatus)}</span>`:""}<div class="goal-chips"><span class="chip ${ownerCls(g.owner)}">${owner(g.owner)}</span><span class="chip goal-deadline">${g.end.slice(5,7)}月前完成</span></div></div><h3>${escapeHtml(g.title)}</h3><small>${g.start} 至 ${g.end}</small>${progress}<div class="goal-actions"><small>最近：${escapeHtml(latestSummary)}</small><div class="row-actions"><button class="icon-btn compact" data-progress="${g.id}" title="记录进展"><i data-lucide="plus"></i></button><button class="icon-btn compact" data-goal-details="${g.id}" title="查看进展详情"><i data-lucide="list"></i></button><button class="icon-btn compact" data-edit-goal="${g.id}" title="编辑目标"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-goal="${g.id}" title="删除目标"><i data-lucide="trash-2"></i></button></div></div></article>`;
}
function ganttProgressRatio(goal,key="single"){
  const target=Math.max(1,Number(goal.target||0));
  const amount=goal.owner==="shared"
    ?Number(goalMemberProgress(goal)[key]||0)
    :Number(goal.current||0);
  return Math.max(0,Math.min(1,amount/target));
}
function ganttDatePosition(value){
  const [year,month,day]=String(value).slice(0,10).split("-").map(Number);
  const monthStart=year*12+month-1;
  const daysInMonth=new Date(year,month,0).getDate();
  return monthStart+(Math.max(1,day||1)-1)/daysInMonth;
}
function ganttYearSegment(goal,key,year){
  const goalStart=ganttDatePosition(goal.start);
  const goalEnd=Math.max(goalStart,ganttDatePosition(goal.end));
  const yearStart=year*12;
  const yearEnd=(year+1)*12;
  const segmentStart=Math.max(goalStart,yearStart);
  const segmentEnd=Math.min(goalEnd,yearEnd);
  const progressPosition=goalStart+(goalEnd-goalStart)*ganttProgressRatio(goal,key);
  const segmentLength=segmentEnd-segmentStart;
  const fill=segmentLength<=1e-9
    ?0
    :Math.max(0,Math.min(100,(progressPosition-segmentStart)/segmentLength*100));
  const boundaryTolerance=1e-9;
  const markerAtStart=Math.abs(progressPosition-segmentStart)<boundaryTolerance;
  const markerAtEnd=Math.abs(progressPosition-segmentEnd)<boundaryTolerance;
  const markerVisible=(
    progressPosition>segmentStart&&progressPosition<segmentEnd
  )||markerAtStart||markerAtEnd;
  return {fill,markerVisible,markerAtStart,markerAtEnd};
}
function ganttYearRange(goal,year){
  const yearStart=year*12;
  const yearEnd=(year+1)*12;
  const start=Math.max(ganttDatePosition(goal.start),yearStart);
  const end=Math.min(ganttDatePosition(goal.end),yearEnd);
  if(end-start<=1e-9)return null;
  return {
    left:(start-yearStart)/12*100,
    right:(yearEnd-end)/12*100
  };
}
function ganttProgressTrack(goal,year){
  const line=(key,icon)=>{
    const segment=ganttYearSegment(goal,key,year);
    const markerClass=segment.markerAtStart
      ?" at-start"
      :segment.markerAtEnd
        ?" at-end"
        :"";
    return `<div class="duo-progress-line ${key}">
      <span class="duo-person"><svg data-lucide="${icon}"></svg>${owner(key)}</span>
      <div class="duo-track" style="--p:${segment.fill}%">
        <span class="duo-fill"></span>${segment.markerVisible?`<i class="duo-marker${markerClass}"><svg data-lucide="${icon}"></svg></i>`:""}
      </div>
      <b></b>
    </div>`;
  };
  if(goal.owner==="shared"){
    return `<div class="duo-progress gantt ${goalTone(goal)}">${line("a","moon")}${line("b","star")}</div>`;
  }
  const segment=ganttYearSegment(goal,"single",year);
  const markerClass=segment.markerAtStart?" at-start":segment.markerAtEnd?" at-end":"";
  return `<div class="single-progress gantt ${goal.owner}">
    <div class="duo-track" style="--p:${segment.fill}%">
      <span class="duo-fill"></span>${segment.markerVisible?`<i class="duo-marker${markerClass}"><svg data-lucide="${goalOwnerIcon(goal)}"></svg></i>`:""}
    </div>
  </div>`;
}
function ganttCurrentDateMarker(year,monthIndex){
  const now=new Date();
  if(now.getFullYear()!==year||now.getMonth()!==monthIndex)return "";
  const daysInMonth=new Date(year,monthIndex+1,0).getDate();
  const monthProgress=(now.getDate()-1)/Math.max(1,daysInMonth-1);
  return `<i class="gantt-current-date" style="--today-x:${monthProgress*100}%"></i>`;
}
function gantt(goals=state.goals){
  const visible=goalsInCreationOrder(goals).filter(goal=>ganttYearRange(goal,ganttYear));
  return visible.length
    ?`<div class="gantt"><div class="gantt-grid"><div class="gantt-head"><span>目标</span>${Array.from({length:12},(_,i)=>`<span>${i+1}月${ganttCurrentDateMarker(ganttYear,i)}</span>`).join("")}</div>${visible.map(g=>{
      const range=ganttYearRange(g,ganttYear);
      const rangeStyle=`grid-row:1;grid-column:2/14;margin-left:${range.left}%;margin-right:${range.right}%`;
      const bar=g.owner==="shared"
        ?`<div class="gantt-bar duo-gantt" style="${rangeStyle}">${ganttProgressTrack(g,ganttYear)}</div>`
        :`<div class="gantt-bar single-gantt" style="${rangeStyle}">${ganttProgressTrack(g,ganttYear)}</div>`;
      return `<div class="gantt-row"><span class="gantt-label" style="grid-row:1;grid-column:1">${escapeHtml(goalCategoryLabel(g))}</span>${Array.from({length:12},(_,index)=>`<span style="grid-row:1;grid-column:${index+2}"></span>`).join("")}${bar}</div>`;
    }).join("")}</div></div>`
    :'<div class="empty-inline">当前分类还没有可展示的目标。</div>';
}

function shiftMonth(value,amount){
  const [year,month]=value.split("-").map(Number);
  const date=new Date(year,month-1+amount,1);
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}`;
}
function intimacyCalendar(){
  const [year,month]=intimacyMonth.split("-").map(Number);
  const first=new Date(year,month-1,1);
  const mondayOffset=(first.getDay()+6)%7;
  const start=new Date(year,month-1,1-mondayOffset);
  const records=new Map();
  const addRecord=(date,record)=>{
    if(!records.has(date))records.set(date,[]);
    records.get(date).push(record);
  };
  (state.intimacy||[]).forEach(record=>{
    const type=record.type||"heart";
    if(type!=="period"){
      addRecord(record.date,record);
      return;
    }
    let cursor=dateFromLocal(record.date);
    const end=dateFromLocal(record.endDate||record.date);
    for(let index=0;cursor<=end&&index<370;index+=1){
      addRecord(localDateString(cursor),record);
      cursor=addDays(cursor,1);
    }
  });
  const cells=Array.from({length:42},(_,index)=>{
    const date=new Date(start);
    date.setDate(start.getDate()+index);
    const dateValue=localDateString(date);
    const dayRecords=records.get(dateValue)||[];
    const heartRecord=dayRecords.find(item=>(item.type||"heart")==="heart");
    const noteRecord=dayRecords.find(item=>(item.type||"heart")!=="heart");
    const record=heartRecord||noteRecord;
    const isToday=dateValue===today();
    const outside=date.getMonth()!==month-1;
    const classes=[
      "intimacy-day",
      outside?"outside":"",
      isToday?"is-today":"",
      heartRecord?"has-heart":"",
      noteRecord?"has-note":"",
      animateHeartDate===dateValue&&heartRecord?"heart-new":""
    ].filter(Boolean).join(" ");
    return `<button class="${classes}" type="button" ${record?`data-intimacy-id="${record.id}" data-intimacy-date="${dateValue}"`:""} aria-label="${dateValue}${heartRecord?"，有一颗心":noteRecord?"，有一条记录":""}">
      <span class="day-number">${date.getDate()}</span>
      ${heartRecord?'<span class="calendar-heart" aria-hidden="true">♥</span>':""}
      ${noteRecord?'<span class="calendar-note-dot" aria-hidden="true"></span>':""}
    </button>`;
  }).join("");
  return `<div class="intimacy-calendar">
    <div class="calendar-toolbar">
      <button class="icon-btn compact" data-intimacy-month="-1" title="上个月"><i data-lucide="chevron-left"></i></button>
      <strong>${year}年${month}月</strong>
      <div class="calendar-actions"><button class="icon-btn compact" data-intimacy-month="1" title="下个月"><i data-lucide="chevron-right"></i></button><button class="text-button today-button" data-intimacy-today>回到今天</button></div>
    </div>
    <div class="calendar-week">${["一","二","三","四","五","六","日"].map(day=>`<span>${day}</span>`).join("")}</div>
    <div class="calendar-days">${cells}</div>
  </div>`;
}

function healthPage(){
  const report=sleepReportFor(healthMonth,healthOwner);
  const display=report||blankSleepReport(healthMonth);
  const month=monthLabel(healthMonth);
  const sleepQuality=display.quality?.trim();
  const sleepNote=display.note?.trim();
  const metricValue=(value,suffix="")=>value!==""&&value!=null?`${value}${suffix}`:"--";
  return `<div class="filters health-owner-tabs">${[["a","月的作息"],["b","亮的作息"]].map(([key,label])=>`<button class="filter ${healthOwner===key?"active":""}" data-health-owner="${key}">${label}</button>`).join("")}</div>
  <article class="card health-banner"><div><h2>健康作息月报</h2><div class="health-month-switch"><button class="icon-btn compact" data-health-month="-1" title="上个月"><i data-lucide="chevron-left"></i></button><strong>${month}</strong><button class="icon-btn compact" data-health-month="1" title="下个月"><i data-lucide="chevron-right"></i></button><button class="text-button" data-health-today>回到本月</button></div></div><button class="btn primary" data-form="sleep" data-sleep-mode="new"><i data-lucide="pencil"></i>填写睡眠月报</button></article>
  <section class="grid g4" style="margin-top:16px">${metric("日均入睡",metricValue(display.bedtime),month,"moon","blue")}${metric("日均醒来",metricValue(display.wake),month,"sunrise","gold")}${metric("日均睡眠",metricValue(display.duration,"h"),month,"bed-double","green")}${metric("零星小睡",metricValue(display.nap,"h"),month,"coffee","coral")}</section>
  <article class="card pad" style="margin-top:16px"><div class="card-head"><div><h2>月度复盘</h2><p>${month}</p></div>${report?'<button class="btn outline small-btn" data-form="sleep" data-sleep-mode="edit"><i data-lucide="pencil"></i>修改</button>':""}</div><div class="timeline"><div class="timeline-item"><strong>睡眠质量${sleepQuality?`：${escapeHtml(sleepQuality)}`:""}</strong><p>${sleepQuality?"已填写本月睡眠质量。":"本月还没有填写睡眠质量。"}</p></div><div class="timeline-item"><strong>下月准备调整</strong><p>${display.next||"本月还没有填写调整计划。"}</p></div></div></article>
  <section class="health-lower" style="margin-top:16px">
    <article class="card pad intimacy-card"><div class="card-head"><div><h2>亲密日历</h2><p>只属于两个人的小日历</p></div><button class="btn outline small-btn intimacy-add-button" data-form="intimacy"><span aria-hidden="true">♡</span><i class="native-intimacy-heart" data-lucide="heart"></i>记一颗心</button></div>${intimacyCalendar()}</article>
    <article class="card pad health-supplement"><div class="card-head"><div><h2>月报补充</h2><p>记录数字以外的感受</p></div></div><div class="activity-list">${activity("brain","这个月精神状态如何？",display.energy||"还没有填写","","purple")}${activity("calendar-heart","影响作息的事情",sleepNote||"还没有填写","","coral")}${activity("footprints","下个月想改变什么？",display.next||"还没有填写","","green")}</div></article>
  </section>`;
}

function financePage(){
  const year=financeMonth.slice(0,4);
  const records=state.expenses.filter(item=>
    (financeAnnual?item.month?.startsWith(year):item.month===financeMonth)
    &&(financeOwner==="all"||item.owner===financeOwner)
  );
  const total=records.reduce((sum,item)=>sum+Number(item.amount),0);
  const shared=records.filter(item=>item.scope==="共同支出").reduce((sum,item)=>sum+Number(item.amount),0);
  const a=records.filter(item=>item.owner==="a").reduce((sum,item)=>sum+Number(item.amount),0);
  const b=records.filter(item=>item.owner==="b").reduce((sum,item)=>sum+Number(item.amount),0);
  const categories=[...new Set(records.map(item=>item.category))];
  const colors=["var(--coral)","var(--green)","var(--blue)","var(--gold)","var(--purple)","#88958d","#c9845c","#5d8e91"];
  let cursor=0;
  const categoryData=categories.map((category,index)=>{
    const amount=records.filter(item=>item.category===category).reduce((sum,item)=>sum+Number(item.amount),0);
    const percentValue=total?amount/total*100:0;
    const start=cursor;cursor+=percentValue;
    return {category,amount,percent:percentValue,color:colors[index%colors.length],start,end:cursor};
  }).sort((x,y)=>y.amount-x.amount);
  cursor=0;
  categoryData.forEach(item=>{item.start=cursor;cursor+=item.percent;item.end=cursor});
  const gradient=categoryData.length?`conic-gradient(${categoryData.map(item=>`${item.color} ${item.start}% ${item.end}%`).join(",")})`:"#eceeea";
  const budget=financeAnnual
    ?Object.entries(state.financeBudgets||{}).filter(([month])=>month.startsWith(year)).reduce((sum,[,amount])=>sum+Number(amount||0),0)
    :Number(state.financeBudgets?.[financeMonth]||0);
  const monthlyTotals=Array.from({length:12},(_,index)=>{
    const month=`${year}-${String(index+1).padStart(2,"0")}`;
    return {month,index:index+1,total:state.expenses.filter(item=>item.month===month).reduce((sum,item)=>sum+Number(item.amount),0)};
  });
  const maxMonth=Math.max(1,...monthlyTotals.map(item=>item.total));
  return `<div class="toolbar finance-page-toolbar"><div class="finance-toolbar-left"><div class="finance-switcher"><div class="finance-month-nav"><button class="icon-btn compact" data-finance-shift="-1"><i data-lucide="chevron-left"></i></button><strong>${financeAnnual?`${year}年`:monthLabel(financeMonth)}</strong><button class="icon-btn compact" data-finance-shift="1"><i data-lucide="chevron-right"></i></button></div><button class="btn ${financeAnnual?"primary":"outline"} small-btn" data-finance-annual><i data-lucide="chart-column"></i>${financeAnnual?"查看月度":"全年统计"}</button></div><div class="filters finance-owner-switch">${[["all","全部记录"],["a","月的支出"],["b","亮的支出"]].map(([key,label])=>`<button class="filter ${financeOwner===key?"active":""}" data-finance-owner="${key}">${label}</button>`).join("")}</div></div><button class="btn primary" data-form="expense"><i data-lucide="plus"></i>记录月度支出</button></div>
  <article class="card pad"><div class="finance-grid"><div class="summary"><span>${financeAnnual?"全年":"本月"}总支出</span><strong>${money(total)}</strong></div><div class="summary"><span>共同支出</span><strong>${money(shared)}</strong></div><div class="summary"><span>月 · 支出</span><strong>${money(a)}</strong></div><div class="summary"><span>亮 · 支出</span><strong>${money(b)}</strong></div></div><div class="budget"><div><strong>${financeAnnual?"全年共同预算":"共同预算使用情况"}</strong><span>${money(shared)} / ${budget?money(budget):"未设置"}</span><button class="text-button" data-form="budget" data-budget-month="${financeMonth}">设置预算</button></div><div class="bar coralbar" style="margin-top:8px"><span style="width:${budget?Math.min(100,shared/budget*100):0}%"></span></div></div></article>
  ${financeAnnual?`<article class="card pad" style="margin-top:16px"><div class="card-head"><div><h2>全年月度趋势</h2><p>${year}年各月支出自动汇总</p></div></div><div class="annual-bars">${monthlyTotals.map(item=>`<div><span style="height:${Math.max(3,item.total/maxMonth*100)}%"></span><b>${item.index}月</b><small>${item.total?money(item.total):"—"}</small></div>`).join("")}</div></article>`:""}
  <section class="grid g2" style="margin-top:16px"><article class="card pad finance-detail-card finance-category-card"><div class="card-head"><div><h2>支出分类</h2><p>${financeAnnual?"全年":"本月"}消费结构</p></div></div><div class="donut-layout"><div class="donut dynamic" style="background:${gradient}"><span>${financeAnnual?"全年":"本月"}<strong>${money(total)}</strong></span></div><div class="legend">${categoryData.map(item=>`<div><i style="background:${item.color}"></i><span>${escapeHtml(item.category)}</span><b>${item.percent.toFixed(1)}%</b></div>`).join("")||'<div class="empty-inline">当前月份还没有支出记录。</div>'}</div></div></article><article class="card pad expense-record-card finance-detail-card"><div class="card-head"><div><h2>${financeAnnual?"全年记录":"本月记录"}</h2><p>每条记录代表一个月度分类汇总</p></div></div><div class="expense-list">${records.slice().reverse().map(item=>`<div class="expense-row"><div><b>${escapeHtml(item.category)}</b><small>${escapeHtml(item.note||item.scope)} · ${monthLabel(item.month)}</small></div><span class="chip ${ownerCls(item.owner)}">${owner(item.owner)}</span><strong>${money(item.amount)}</strong><div class="row-actions"><button class="icon-btn compact" data-edit-expense="${item.id}" title="编辑"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-expense="${item.id}" title="删除"><i data-lucide="trash-2"></i></button></div></div>`).join("")||'<div class="empty-inline">当前范围还没有支出记录。</div>'}</div></article></section>`;
}

function mediaPreview(media,label="生活记录"){
  const thumbPath=media.thumbPath||media.path||"";
  const thumbUrl=media.thumbUrl||media.url||"";
  const source=cachedSource(media.localThumbUrl,thumbPath,thumbUrl,"");
  if(media.kind==="video"){
    return `<button class="memory-media-item video" type="button" data-video="${escapeHtml(media.url||"")}" data-video-path="${escapeHtml(media.path||"")}" aria-label="播放视频">
      ${source?`<img src="${escapeHtml(source)}"${cacheAttributes(thumbPath,thumbUrl)} alt="${escapeHtml(label)}视频封面">`:""}
      <i data-lucide="play"></i><span>${media.duration?`${Math.ceil(media.duration)}秒`:"视频"}</span>
    </button>`;
  }
  if(isVisualMedia(media)){
    return `<button class="memory-media-item" type="button" data-lightbox="${escapeHtml(media.url||"")}" data-lightbox-path="${escapeHtml(media.path||"")}" aria-label="查看图片"><img src="${escapeHtml(source)}"${cacheAttributes(thumbPath,thumbUrl)} alt="${escapeHtml(label)}"></button>`;
  }
  return `<button class="attachment-chip" type="button" data-attachment="${escapeHtml(media.url||"")}" data-attachment-path="${escapeHtml(media.path||"")}" data-attachment-name="${escapeHtml(media.name||"附件")}"><i data-lucide="${media.kind==="audio"?"audio-lines":"paperclip"}"></i>${escapeHtml(media.name||"附件")}</button>`;
}
let activeMemoryGallery=[];
let activeMemoryGalleryIndex=0;
let lightboxTouchSwipeEnabled=false;
let videoPageScroll={x:0,y:0};
let lightboxGalleryAnimationToken=0;
let lightboxImageRequestToken=0;
let lightboxGalleryAnimating=false;
let lightboxGallerySlideClone=null;
let suppressNextLightboxClick=false;
let suppressLightboxClickTimer=0;
let lightboxSingleTapTimer=0;
let lightboxPendingTap={time:0,x:0,y:0};
let lightboxZoomAnimation=null;
const lightboxFollowGesture={
  pointerId:null,mode:"",deltaX:0,deltaY:0,direction:0,
  preview:null,previewPromise:null,previewToken:0,previewIndex:-1,previewSource:"",
  animations:[]
};
const lightboxGesture={
  scale:1,x:0,y:0,pointers:new Map(),startDistance:0,startScale:1,
  dragPointer:null,dragStartX:0,dragStartY:0,dragOriginX:0,dragOriginY:0,
  tapPointer:null,tapStartX:0,tapStartY:0,tapMoved:false,gestureWasMulti:false,
  pinchStartMidX:0,pinchStartMidY:0,pinchOriginX:0,pinchOriginY:0,
  pinchCenterX:0,pinchCenterY:0
};
let lightboxPageScroll={x:0,y:0};
let lightboxHistoryActive=false;
let lightboxHistoryClosing=false;
function isTouchImageViewer(){
  const agent=navigator.userAgent||"";
  const mobileDevice=navigator.userAgentData?.mobile===true
    ||/Android|iPhone|iPad|iPod|Mobile/i.test(agent)
    ||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  return mobileDevice||window.matchMedia?.("(hover: none) and (pointer: coarse)")?.matches===true;
}
function syncDialogVisualViewport(){
  const height=window.visualViewport?.height||window.innerHeight;
  document.documentElement.style.setProperty("--dialog-visual-height",`${Math.round(height)}px`);
}
function syncLightboxViewport(){
  const dialog=document.querySelector("#lightbox-dialog");
  if(!dialog)return;
  const viewport=window.visualViewport;
  const width=viewport?.width||window.innerWidth;
  const height=viewport?.height||window.innerHeight;
  const offsetLeft=viewport?.offsetLeft||0;
  const offsetTop=viewport?.offsetTop||0;
  const touchFullscreen=isTouchImageViewer();
  const gutter=width<=680?8:14;
  const dialogWidth=touchFullscreen?width:Math.max(280,Math.min(1100,width-gutter*2));
  const dialogHeight=touchFullscreen?height:Math.max(240,Math.min(850,height-gutter*2));
  dialog.classList.toggle("is-touch-fullscreen",touchFullscreen);
  dialog.style.width=`${dialogWidth}px`;
  dialog.style.height=`${dialogHeight}px`;
  dialog.style.maxHeight=`${dialogHeight}px`;
  dialog.style.left=`${offsetLeft+(width-dialogWidth)/2}px`;
  dialog.style.top=`${offsetTop+(height-dialogHeight)/2}px`;
  syncDialogVisualViewport();
  requestAnimationFrame(fitLightboxImage);
}
function fitLightboxImage(){
  const stage=document.querySelector("#lightbox-stage");
  const image=document.querySelector("#lightbox-image");
  if(!stage||!image?.naturalWidth||!image?.naturalHeight)return;
  const style=getComputedStyle(stage);
  const availableWidth=Math.max(1,stage.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
  const availableHeight=Math.max(1,stage.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom));
  const fit=Math.min(availableWidth/image.naturalWidth,availableHeight/image.naturalHeight);
  image.style.width=`${Math.max(1,Math.floor(image.naturalWidth*fit))}px`;
  image.style.height=`${Math.max(1,Math.floor(image.naturalHeight*fit))}px`;
}
function applyLightboxTransform(){
  const image=document.querySelector("#lightbox-image");
  if(!image)return;
  image.style.transform=`translate3d(${lightboxGesture.x}px,${lightboxGesture.y}px,0) scale(${lightboxGesture.scale})`;
}
function resetLightboxTransform(){
  lightboxZoomAnimation?.cancel();
  lightboxZoomAnimation=null;
  Object.assign(lightboxGesture,{
    scale:1,x:0,y:0,startDistance:0,startScale:1,
    dragPointer:null,dragStartX:0,dragStartY:0,dragOriginX:0,dragOriginY:0,
    tapPointer:null,tapStartX:0,tapStartY:0,tapMoved:false,gestureWasMulti:false,
    pinchStartMidX:0,pinchStartMidY:0,pinchOriginX:0,pinchOriginY:0,
    pinchCenterX:0,pinchCenterY:0
  });
  lightboxGesture.pointers.clear();
  document.querySelector("#lightbox-dialog")?.classList.remove("is-zoomed");
  applyLightboxTransform();
}
function setLightboxScale(nextScale){
  lightboxGesture.scale=Math.min(5,Math.max(1,nextScale));
  if(lightboxGesture.scale===1){
    lightboxGesture.x=0;
    lightboxGesture.y=0;
  }
  document.querySelector("#lightbox-dialog")?.classList.toggle("is-zoomed",lightboxGesture.scale>1);
  applyLightboxTransform();
}
function setLightboxPinchScale(nextScale,midX,midY){
  const scale=Math.min(5,Math.max(1,nextScale));
  const ratio=scale/lightboxGesture.startScale;
  lightboxGesture.scale=scale;
  if(scale===1){
    lightboxGesture.x=0;
    lightboxGesture.y=0;
  }else{
    lightboxGesture.x=midX-lightboxGesture.pinchCenterX
      -ratio*(lightboxGesture.pinchStartMidX-lightboxGesture.pinchCenterX-lightboxGesture.pinchOriginX);
    lightboxGesture.y=midY-lightboxGesture.pinchCenterY
      -ratio*(lightboxGesture.pinchStartMidY-lightboxGesture.pinchCenterY-lightboxGesture.pinchOriginY);
  }
  document.querySelector("#lightbox-dialog")?.classList.toggle("is-zoomed",scale>1);
  applyLightboxTransform();
}
function setLightboxScaleAtPoint(nextScale,clientX,clientY){
  const stage=document.querySelector("#lightbox-stage");
  const image=document.querySelector("#lightbox-image");
  if(!stage||!image)return;
  lightboxZoomAnimation?.cancel();
  lightboxZoomAnimation=null;
  const startTransform=`translate3d(${lightboxGesture.x}px,${lightboxGesture.y}px,0) scale(${lightboxGesture.scale})`;
  const scale=Math.min(5,Math.max(1,nextScale));
  const currentScale=lightboxGesture.scale;
  const rect=stage.getBoundingClientRect();
  const centerX=rect.left+rect.width/2;
  const centerY=rect.top+rect.height/2;
  const ratio=scale/currentScale;
  if(scale===1){
    lightboxGesture.x=0;
    lightboxGesture.y=0;
  }else{
    lightboxGesture.x=clientX-centerX-ratio*(clientX-centerX-lightboxGesture.x);
    lightboxGesture.y=clientY-centerY-ratio*(clientY-centerY-lightboxGesture.y);
  }
  lightboxGesture.scale=scale;
  document.querySelector("#lightbox-dialog")?.classList.toggle("is-zoomed",scale>1);
  applyLightboxTransform();
  const endTransform=`translate3d(${lightboxGesture.x}px,${lightboxGesture.y}px,0) scale(${scale})`;
  if(typeof image.animate==="function"&&!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){
    const animation=image.animate([
      {transform:startTransform},
      {transform:endTransform}
    ],{
      duration:240,
      easing:"cubic-bezier(.2,.72,.25,1)"
    });
    lightboxZoomAnimation=animation;
    animation.finished.catch(()=>{}).finally(()=>{
      if(lightboxZoomAnimation===animation)lightboxZoomAnimation=null;
    });
  }
}
function clearPendingLightboxTap(){
  clearTimeout(lightboxSingleTapTimer);
  lightboxSingleTapTimer=0;
  lightboxPendingTap={time:0,x:0,y:0};
}
function handleLightboxTouchTap(clientX,clientY){
  const now=performance.now();
  const isDoubleTap=Boolean(
    lightboxSingleTapTimer
    &&now-lightboxPendingTap.time<=220
    &&Math.hypot(clientX-lightboxPendingTap.x,clientY-lightboxPendingTap.y)<=36
  );
  preventLightboxClickThrough();
  if(isDoubleTap){
    clearPendingLightboxTap();
    setLightboxScaleAtPoint(lightboxGesture.scale>1?1:2.5,clientX,clientY);
    return;
  }
  clearPendingLightboxTap();
  lightboxPendingTap={time:now,x:clientX,y:clientY};
  lightboxSingleTapTimer=setTimeout(()=>{
    lightboxSingleTapTimer=0;
    lightboxPendingTap={time:0,x:0,y:0};
    closeLightboxViewer();
  },220);
}
function pushLightboxHistoryState(){
  if(!isTouchImageViewer()||lightboxHistoryActive)return;
  history.pushState({...history.state,lightboxViewer:true},"");
  lightboxHistoryActive=true;
}
function closeLightboxViewer(){
  const dialog=document.querySelector("#lightbox-dialog");
  if(!dialog?.open)return;
  if(isTouchImageViewer()&&lightboxHistoryActive){
    history.back();
    return;
  }
  dialog.close();
}
function preventLightboxClickThrough(){
  suppressNextLightboxClick=true;
  clearTimeout(suppressLightboxClickTimer);
  suppressLightboxClickTimer=setTimeout(()=>{
    suppressNextLightboxClick=false;
  },300);
}
function showLightboxDialog(){
  const dialog=document.querySelector("#lightbox-dialog");
  lightboxPageScroll={x:window.scrollX,y:window.scrollY};
  cancelLightboxFollowGesture();
  resetLightboxTransform();
  syncLightboxViewport();
  if(!dialog.open){
    dialog.showModal();
    pushLightboxHistoryState();
  }
  if(!isTouchImageViewer())dialog.querySelector(".lightbox-close")?.focus({preventScroll:true});
}
function animateLightboxGalleryImage(image,keyframes){
  if(typeof image.animate!=="function")return Promise.resolve();
  const animation=image.animate(keyframes,{
    duration:220,
    easing:"cubic-bezier(.22,.75,.28,1)"
  });
  return animation.finished.catch(()=>{});
}
function lightboxFollowPreviewTransform(offsetX){
  return `translate3d(${offsetX}px,0,0) scale(1)`;
}
function clearLightboxFollowAnimations(){
  lightboxFollowGesture.animations.forEach(animation=>animation?.cancel?.());
  lightboxFollowGesture.animations=[];
}
function cancelLightboxFollowGesture({restore=true}={}){
  clearLightboxFollowAnimations();
  lightboxFollowGesture.previewToken++;
  lightboxFollowGesture.preview?.remove();
  Object.assign(lightboxFollowGesture,{
    pointerId:null,mode:"",deltaX:0,deltaY:0,direction:0,
    preview:null,previewPromise:null,previewIndex:-1,previewSource:""
  });
  if(restore)applyLightboxTransform();
}
function fitLightboxFollowPreview(preview){
  const stage=document.querySelector("#lightbox-stage");
  if(!stage||!preview?.naturalWidth||!preview?.naturalHeight)return;
  const style=getComputedStyle(stage);
  const paddingLeft=parseFloat(style.paddingLeft)||0;
  const paddingRight=parseFloat(style.paddingRight)||0;
  const paddingTop=parseFloat(style.paddingTop)||0;
  const paddingBottom=parseFloat(style.paddingBottom)||0;
  const availableWidth=Math.max(1,stage.clientWidth-paddingLeft-paddingRight);
  const availableHeight=Math.max(1,stage.clientHeight-paddingTop-paddingBottom);
  const fit=Math.min(availableWidth/preview.naturalWidth,availableHeight/preview.naturalHeight);
  const width=Math.max(1,Math.floor(preview.naturalWidth*fit));
  const height=Math.max(1,Math.floor(preview.naturalHeight*fit));
  Object.assign(preview.style,{
    position:"absolute",
    left:`${paddingLeft+(availableWidth-width)/2}px`,
    top:`${paddingTop+(availableHeight-height)/2}px`,
    width:`${width}px`,
    height:`${height}px`,
    objectFit:"contain",
    zIndex:"1",
    pointerEvents:"none",
    transformOrigin:"center center"
  });
  preview.style.setProperty("max-width","none","important");
  preview.style.setProperty("max-height","none","important");
}
async function resolveLightboxGallerySource(item){
  let source=item?.url||"";
  try{source=item?.path?await persistentMediaUrl(item.path,item.url):item.url}
  catch{try{source=item?.path?await refreshPersistentMediaUrl(item.path):item.url}catch{source=item?.url||""}}
  return source;
}
function updateLightboxFollowPosition(){
  const image=document.querySelector("#lightbox-image");
  const stage=document.querySelector("#lightbox-stage");
  if(!image||!stage)return;
  if(lightboxFollowGesture.mode==="horizontal"){
    image.style.transform=`translate3d(${lightboxFollowGesture.deltaX}px,0,0) scale(1)`;
    if(lightboxFollowGesture.preview){
      const offset=lightboxFollowGesture.direction*stage.clientWidth+lightboxFollowGesture.deltaX;
      lightboxFollowGesture.preview.style.transform=lightboxFollowPreviewTransform(offset);
    }
  }else if(lightboxFollowGesture.mode==="down"){
    image.style.transform=`translate3d(0,${lightboxFollowGesture.deltaY}px,0) scale(1)`;
  }
}
function prepareLightboxFollowPreview(direction){
  if(!direction||activeMemoryGallery.length<2)return Promise.resolve(null);
  const stage=document.querySelector("#lightbox-stage");
  if(!stage)return Promise.resolve(null);
  const previewIndex=(activeMemoryGalleryIndex+direction+activeMemoryGallery.length)%activeMemoryGallery.length;
  if(lightboxFollowGesture.preview&&lightboxFollowGesture.previewIndex===previewIndex){
    return Promise.resolve(lightboxFollowGesture.preview);
  }
  const token=++lightboxFollowGesture.previewToken;
  lightboxFollowGesture.preview?.remove();
  lightboxFollowGesture.preview=null;
  lightboxFollowGesture.previewIndex=previewIndex;
  lightboxFollowGesture.previewSource="";
  const promise=(async()=>{
    const source=await resolveLightboxGallerySource(activeMemoryGallery[previewIndex]);
    if(token!==lightboxFollowGesture.previewToken||lightboxFollowGesture.mode!=="horizontal")return null;
    const preview=new Image();
    preview.className="lightbox-follow-preview";
    preview.alt="相邻图片";
    preview.decoding="async";
    preview.src=source;
    try{await preview.decode()}catch{
      if(!preview.complete){
        await new Promise(resolve=>{
          preview.addEventListener("load",resolve,{once:true});
          preview.addEventListener("error",resolve,{once:true});
        });
      }
    }
    if(token!==lightboxFollowGesture.previewToken||lightboxFollowGesture.mode!=="horizontal"||!preview.naturalWidth)return null;
    fitLightboxFollowPreview(preview);
    stage.append(preview);
    lightboxFollowGesture.preview=preview;
    lightboxFollowGesture.previewSource=source;
    updateLightboxFollowPosition();
    return preview;
  })();
  lightboxFollowGesture.previewPromise=promise;
  promise.finally(()=>{
    if(lightboxFollowGesture.previewPromise===promise)lightboxFollowGesture.previewPromise=null;
  });
  return promise;
}
function startLightboxFollowGesture(mode,direction=0){
  clearPendingLightboxTap();
  lightboxFollowGesture.mode=mode;
  lightboxFollowGesture.direction=direction;
  lightboxFollowGesture.deltaX=0;
  lightboxFollowGesture.deltaY=0;
  if(mode==="horizontal")prepareLightboxFollowPreview(direction);
}
function animateLightboxFollowElement(element,keyframes,duration=190){
  if(!element||typeof element.animate!=="function"||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){
    if(element&&keyframes.length)Object.assign(element.style,keyframes[keyframes.length-1]);
    return Promise.resolve();
  }
  const animation=element.animate(keyframes,{
    duration,
    easing:"cubic-bezier(.22,.75,.28,1)",
    fill:"forwards"
  });
  lightboxFollowGesture.animations.push(animation);
  return animation.finished.catch(()=>{});
}
async function finishLightboxFollowGesture({cancelled=false}={}){
  const stage=document.querySelector("#lightbox-stage");
  const image=document.querySelector("#lightbox-image");
  if(!stage||!image){
    cancelLightboxFollowGesture();
    return;
  }
  const mode=lightboxFollowGesture.mode;
  const deltaX=lightboxFollowGesture.deltaX;
  const deltaY=lightboxFollowGesture.deltaY;
  const direction=lightboxFollowGesture.direction;
  if(mode==="horizontal"){
    const shouldChange=!cancelled&&Math.abs(deltaX)>=50;
    let preview=lightboxFollowGesture.preview;
    if(shouldChange&&!preview&&lightboxFollowGesture.previewPromise){
      lightboxGalleryAnimating=true;
      preview=await lightboxFollowGesture.previewPromise;
      if(!preview)lightboxGalleryAnimating=false;
    }
    if(shouldChange&&preview){
      lightboxGalleryAnimating=true;
      const token=++lightboxGalleryAnimationToken;
      const targetCurrent=-direction*stage.clientWidth;
      const currentPreview=direction*stage.clientWidth+deltaX;
      await Promise.all([
        animateLightboxFollowElement(image,[
          {transform:`translate3d(${deltaX}px,0,0) scale(1)`},
          {transform:`translate3d(${targetCurrent}px,0,0) scale(1)`}
        ],190),
        animateLightboxFollowElement(preview,[
          {transform:lightboxFollowPreviewTransform(currentPreview)},
          {transform:lightboxFollowPreviewTransform(0)}
        ],190)
      ]);
      if(token!==lightboxGalleryAnimationToken)return;
      activeMemoryGalleryIndex=lightboxFollowGesture.previewIndex;
      const source=lightboxFollowGesture.previewSource;
      image.style.visibility="hidden";
      image.removeAttribute("src");
      image.src=source;
      try{await image.decode()}catch{}
      if(token!==lightboxGalleryAnimationToken)return;
      fitLightboxImage();
      const counter=document.querySelector("#lightbox-counter");
      if(counter)counter.textContent=`${activeMemoryGalleryIndex+1} / ${activeMemoryGallery.length}`;
      image.style.visibility="";
      cancelLightboxFollowGesture();
      lightboxGalleryAnimating=false;
      return;
    }
    const previewOffset=direction*stage.clientWidth+deltaX;
    await Promise.all([
      animateLightboxFollowElement(image,[
        {transform:`translate3d(${deltaX}px,0,0) scale(1)`},
        {transform:"translate3d(0,0,0) scale(1)"}
      ],170),
      preview?animateLightboxFollowElement(preview,[
        {transform:lightboxFollowPreviewTransform(previewOffset)},
        {transform:lightboxFollowPreviewTransform(direction*stage.clientWidth)}
      ],170):Promise.resolve()
    ]);
    cancelLightboxFollowGesture();
    return;
  }
  if(mode==="down"){
    const shouldClose=!cancelled&&deltaY>=30;
    if(shouldClose){
      lightboxGalleryAnimating=true;
      const target=Math.max(stage.clientHeight,deltaY+120);
      await animateLightboxFollowElement(image,[
        {transform:`translate3d(0,${deltaY}px,0) scale(1)`},
        {transform:`translate3d(0,${target}px,0) scale(1)`}
      ],150);
      preventLightboxClickThrough();
      closeLightboxViewer();
      return;
    }
    await animateLightboxFollowElement(image,[
      {transform:`translate3d(0,${deltaY}px,0) scale(1)`},
      {transform:"translate3d(0,0,0) scale(1)"}
    ],170);
    cancelLightboxFollowGesture();
  }
}
function createLightboxGallerySlideClone(image){
  const stage=document.querySelector("#lightbox-stage");
  if(!stage||!image.naturalWidth)return null;
  const stageRect=stage.getBoundingClientRect();
  const imageRect=image.getBoundingClientRect();
  const clone=image.cloneNode();
  clone.removeAttribute("id");
  clone.removeAttribute("aria-describedby");
  clone.className="lightbox-slide-clone";
  Object.assign(clone.style,{
    position:"absolute",
    left:`${imageRect.left-stageRect.left}px`,
    top:`${imageRect.top-stageRect.top}px`,
    width:`${imageRect.width}px`,
    height:`${imageRect.height}px`,
    maxWidth:"none",
    maxHeight:"none",
    zIndex:"1",
    pointerEvents:"none",
    transform:"translate3d(0,0,0) scale(1)"
  });
  stage.append(clone);
  return clone;
}
async function showMemoryGalleryImage({slideDirection=0}={}){
  const item=activeMemoryGallery[activeMemoryGalleryIndex];
  if(!item)return;
  cancelLightboxFollowGesture();
  lightboxGallerySlideClone?.remove();
  lightboxGallerySlideClone=null;
  const token=++lightboxGalleryAnimationToken;
  const imageToken=++lightboxImageRequestToken;
  const shouldAnimate=Boolean(
    slideDirection
    &&isTouchImageViewer()
    &&lightboxTouchSwipeEnabled
    &&!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
  );
  lightboxGalleryAnimating=shouldAnimate;
  syncLightboxGalleryControls();
  const image=document.querySelector("#lightbox-image");
  if(!shouldAnimate){
    image.style.visibility="hidden";
    image.removeAttribute("src");
  }
  const source=await resolveLightboxGallerySource(item);
  if(token!==lightboxGalleryAnimationToken||imageToken!==lightboxImageRequestToken)return;
  lightboxGallerySlideClone=shouldAnimate&&image.src?createLightboxGallerySlideClone(image):null;
  resetLightboxTransform();
  image.style.visibility=lightboxGallerySlideClone?"hidden":"";
  image.removeAttribute("src");
  image.src=source;
  if(lightboxGallerySlideClone){
    try{await image.decode()}catch{}
    if(token!==lightboxGalleryAnimationToken){
      lightboxGallerySlideClone?.remove();
      lightboxGallerySlideClone=null;
      image.style.visibility="";
      return;
    }
    fitLightboxImage();
    image.style.visibility="";
    await Promise.all([
      animateLightboxGalleryImage(lightboxGallerySlideClone,[
        {transform:"translate3d(0,0,0) scale(1)"},
        {transform:`translate3d(${-slideDirection*100}vw,0,0) scale(1)`}
      ]),
      animateLightboxGalleryImage(image,[
        {transform:`translate3d(${slideDirection*100}vw,0,0) scale(1)`},
        {transform:"translate3d(0,0,0) scale(1)"}
      ])
    ]);
    lightboxGallerySlideClone?.remove();
    lightboxGallerySlideClone=null;
    if(token!==lightboxGalleryAnimationToken)return;
    applyLightboxTransform();
  }
  const counter=document.querySelector("#lightbox-counter");
  if(counter)counter.textContent=activeMemoryGallery.length>1?`${activeMemoryGalleryIndex+1} / ${activeMemoryGallery.length}`:"";
  if(token===lightboxGalleryAnimationToken)lightboxGalleryAnimating=false;
}
function syncLightboxGalleryControls(){
  const multiple=activeMemoryGallery.length>1;
  document.querySelectorAll("#lightbox-dialog [data-gallery-shift]").forEach(button=>{
    button.hidden=!multiple||(isTouchImageViewer()&&lightboxTouchSwipeEnabled);
  });
}
function openNoteImageGallery(clickedButton){
  lightboxGalleryAnimationToken++;
  lightboxImageRequestToken++;
  const gallery=[...document.querySelectorAll("#note-editor .note-inline-media button[data-lightbox]")]
    .map(button=>({
      button,
      url:button.dataset.lightbox||button.querySelector("img")?.src||"",
      path:button.dataset.lightboxPath||""
    }))
    .filter(item=>item.url||item.path);
  if(!gallery.length)return;
  const clickedIndex=gallery.findIndex(item=>item.button===clickedButton);
  lightboxTouchSwipeEnabled=true;
  activeMemoryGallery=gallery.map(({url,path})=>({url,path}));
  activeMemoryGalleryIndex=clickedIndex>=0?clickedIndex:0;
  showLightboxDialog();
  showMemoryGalleryImage();
}
function openMemoryGallery(memoryId){
  const memory=state.memories.find(item=>item.id===memoryId);
  lightboxGalleryAnimationToken++;
  lightboxImageRequestToken++;
  lightboxTouchSwipeEnabled=false;
  activeMemoryGallery=(memory?.media||[]).filter(isVisualMedia);
  activeMemoryGalleryIndex=0;
  if(!activeMemoryGallery.length)return;
  document.querySelector("#memory-gallery-title").textContent=memory.title||"回忆照片";
  document.querySelector("#memory-gallery-grid").innerHTML=activeMemoryGallery.map((item,index)=>{
    const thumbPath=item.thumbPath||item.path||"";
    const thumbUrl=item.thumbUrl||item.url||"";
    const source=cachedSource(item.localThumbUrl,thumbPath,thumbUrl,"");
    return `<button class="memory-gallery-thumb" type="button" data-memory-gallery-image="${index}" aria-label="查看第${index+1}张原图"><img src="${escapeHtml(source)}"${cacheAttributes(thumbPath,thumbUrl)} alt="${escapeHtml(memory.title||"回忆照片")} 第${index+1}张"></button>`;
  }).join("");
  const pageScroll={x:window.scrollX,y:window.scrollY};
  const dialog=document.querySelector("#memory-gallery-dialog");
  dialog.showModal();
  dialog.querySelector(".close-dialog")?.focus({preventScroll:true});
  icons();
}
function memoryCover(memory){
  const media=(memory.media||[]).filter(item=>isVisualMedia(item)||item.kind==="video");
  if(!media.length)return "";
  const images=media.filter(isVisualMedia);
  const first=images[0]||media[0];
  const cover=first.kind==="video"?mediaPreview(first,memory.title)
    :`<button class="memory-media-item" type="button" ${images.length>1?`data-memory-gallery="${escapeHtml(memory.id)}"`:`data-lightbox="${escapeHtml(first.url||"")}" data-lightbox-path="${escapeHtml(first.path||"")}"`} aria-label="查看回忆照片"><img src="${escapeHtml(cachedSource(first.localThumbUrl,first.thumbPath||first.path,first.thumbUrl||first.url))}"${cacheAttributes(first.thumbPath||first.path,first.thumbUrl||first.url)} alt="${escapeHtml(memory.title)}">${images.length>1?`<span class="memory-gallery-count"><i data-lucide="images"></i>${images.length}</span>`:""}</button>`;
  return `<div class="memory-media">${cover}</div>`;
}
function openMemoryDetail(memoryId){
  const memory=state.memories.find(item=>item.id===memoryId&&item.kind!=="growth_archive");
  if(!memory)return;
  lightboxGalleryAnimationToken++;
  lightboxImageRequestToken++;
  const media=memory.media||[];
  const images=media.filter(isVisualMedia);
  lightboxTouchSwipeEnabled=false;
  activeMemoryGallery=images.map(item=>({url:item.url||"",path:item.path||""}));
  activeMemoryGalleryIndex=0;
  const mediaMarkup=media.map(item=>{
    if(isVisualMedia(item)){
      const index=images.indexOf(item);
      const thumbPath=item.thumbPath||item.path||"";
      const thumbUrl=item.thumbUrl||item.url||"";
      return `<button class="memory-detail-media-item" type="button" data-memory-detail-image="${index}" data-memory-id="${escapeHtml(memory.id)}" aria-label="查看图片大图"><img src="${escapeHtml(cachedSource(item.localThumbUrl,thumbPath,thumbUrl))}"${cacheAttributes(thumbPath,thumbUrl)} alt="${escapeHtml(memory.title)}"></button>`;
    }
    return mediaPreview(item,memory.title);
  }).join("");
  document.querySelector("#memory-detail-title").textContent=memory.title||"生活回忆";
  document.querySelector("#memory-detail-content").innerHTML=`
    ${mediaMarkup?`<section class="memory-detail-media">${mediaMarkup}</section>`:""}
    <section class="memory-detail-copy">
      <div class="memory-detail-meta"><time>${escapeHtml(memory.date||"")}</time>${memory.place?`<span><i data-lucide="map-pin"></i>${escapeHtml(memory.place)}</span>`:""}</div>
      ${memory.text?`<p>${escapeHtml(memory.text)}</p>`:'<p class="memory-detail-empty">这段回忆没有补充文字。</p>'}
      <small>${owner(memory.createdBy||"a")}</small>
    </section>`;
  const dialog=document.querySelector("#memory-detail-dialog");
  dialog.classList.toggle("is-text-only",!mediaMarkup);
  dialog.classList.remove("is-copy-scrollable");
  if(!dialog.open)dialog.showModal();
  dialog.querySelector(".close-dialog")?.focus({preventScroll:true});
  icons();
  hydrateVisibleMedia(dialog).catch(()=>{});
  syncMemoryDetailScroll();
  requestAnimationFrame(()=>requestAnimationFrame(syncMemoryDetailScroll));
}
function syncMemoryDetailScroll(){
  const dialog=document.querySelector("#memory-detail-dialog");
  if(!dialog.open)return;
  const content=dialog.querySelector(".memory-detail-content");
  const media=content.querySelector(".memory-detail-media");
  const copy=content.querySelector(".memory-detail-copy");
  const columns=getComputedStyle(content).gridTemplateColumns.trim().split(/\s+/).length;
  const splitDevice=matchMedia("(min-width:681px) and (hover:hover) and (pointer:fine), (min-width:681px) and (min-height:450px) and (orientation:landscape) and (hover:none) and (pointer:coarse)").matches;
  if(!media||columns<2||!splitDevice){
    dialog.classList.remove("is-copy-scrollable");
    return;
  }
  const style=getComputedStyle(content);
  const available=Math.min(window.innerHeight*.9,900)
    -dialog.querySelector(".dialog-head").getBoundingClientRect().height
    -parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
  dialog.classList.toggle("is-copy-scrollable",copy.scrollHeight>available+1);
}
const memoryDetailResizeObserver=new ResizeObserver(()=>{
  requestAnimationFrame(syncMemoryDetailScroll);
});
memoryDetailResizeObserver.observe(document.querySelector("#memory-detail-content"));
function growthArchiveGoal(memory){
  return state.goals.find(goal=>goal.id===memory.sourceGoalId)||null;
}
function growthArchiveProgress(goal,reason="completed"){
  if(!goal)return "";
  const progress=goal.owner==="shared"
    ?duoProgressTrack(goal,"detail")
    :`<div class="growth-archive-single"><div><span>${owner(goal.owner)}的进度</span><strong>${goal.current}/${goal.target}<small>${escapeHtml(goal.unit)}</small></strong></div>${singleProgressTrack(goal,"detail")}</div>`;
  return `<div class="growth-archive-progress is-${reason==="completed"?"completed":"ended"}">${progress}</div>`;
}
function growthArchiveCard(memory){
  const goal=growthArchiveGoal(memory);
  const records=goal?.records||[];
  const images=records.flatMap(record=>record.images||[]);
  const cover=images[images.length-1];
  const thumbPath=cover?.thumbPath||cover?.path||"";
  const thumbUrl=cover?.thumbUrl||cover?.url||"";
  const completed=memory.archiveReason==="completed";
  const status=completed?"已完成":"已标记结束";
  return `<article class="card memory-card growth-archive-card ${completed?"is-completed":"is-ended"}">
    ${cover?`<button class="growth-archive-cover" type="button" data-open-growth-archive="${memory.id}" aria-label="查看完整成长过程"><img src="${escapeHtml(cachedSource(cover.localThumbUrl,thumbPath,thumbUrl))}"${cacheAttributes(thumbPath,thumbUrl)} alt="${escapeHtml(memory.title)}"><span><i data-lucide="images"></i>${images.length} 张</span></button>`:""}
    <div class="memory-copy">
      <div class="growth-archive-heading"><span class="chip shared">共同成长</span><span class="growth-archive-status">${status}</span></div>
      <div class="memory-meta"><time>${escapeHtml(memory.date||"")}</time><span>${escapeHtml(goal?goalCategoryLabel(goal):"成长目标")} · ${goal?owner(goal.owner):"共同"}</span></div>
      <h2>${escapeHtml(memory.title)}</h2>
      ${goal?growthArchiveProgress(goal,memory.archiveReason):""}
      <p class="growth-archive-summary">${records.length} 条进展 · ${escapeHtml(goal?.start||"")} 至 ${escapeHtml(memory.date||goal?.end||"")}</p>
      <div class="memory-foot"><button class="btn ghost small-btn growth-archive-action growth-archive-return" data-unarchive-goal="${memory.id}"><i data-lucide="undo-2"></i>取消归档</button><button class="btn outline small-btn growth-archive-action growth-archive-open" data-open-growth-archive="${memory.id}"><i data-lucide="list-tree"></i>查看完整过程</button></div>
    </div>
  </article>`;
}
function memoriesPage(){
  const memories=[...(state.memories||[])].sort((a,b)=>
    Number(Boolean(b.pinned))-Number(Boolean(a.pinned))
    ||String(b.date||"").localeCompare(String(a.date||""))
    ||String(b.createdAt||"").localeCompare(String(a.createdAt||""))
  );
  const years=[...new Set(memories.map(item=>String(item.date||"").slice(0,4)).filter(Boolean))].sort((a,b)=>b.localeCompare(a));
  const places=[...new Set(memories.map(item=>String(item.place||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"zh-CN"));
  const visible=memories.filter(item=>{
    const year=String(item.date||"").slice(0,4);
    const month=String(item.date||"").slice(0,7);
    return (memoryYear==="all"||year===memoryYear)
      &&(memoryMonth==="all"||month===memoryMonth)
      &&(memoryPlace==="all"||item.place===memoryPlace)
      &&(memoryType==="all"
        ||(memoryType==="memory"&&item.kind!=="growth_archive")
        ||(memoryType==="archive"&&item.kind==="growth_archive"));
  });
  const months=memoryYear==="all"?[]:[...new Set(memories.filter(item=>String(item.date).startsWith(memoryYear)).map(item=>String(item.date).slice(0,7)))].sort((a,b)=>b.localeCompare(a));
  return `<div class="toolbar memory-toolbar">
    <div class="memory-filters">
      <select data-memory-year><option value="all">全部年份</option>${years.map(year=>`<option value="${year}" ${memoryYear===year?"selected":""}>${year}年</option>`).join("")}</select>
      <select data-memory-month ${memoryYear==="all"?"disabled":""}><option value="all">全部月份</option>${months.map(month=>`<option value="${month}" ${memoryMonth===month?"selected":""}>${monthLabel(month)}</option>`).join("")}</select>
      <select data-memory-place><option value="all">全部地点</option>${places.map(place=>`<option value="${escapeHtml(place)}" ${memoryPlace===place?"selected":""}>${escapeHtml(place)}</option>`).join("")}</select>
      <select data-memory-type><option value="all" ${memoryType==="all"?"selected":""}>全部内容</option><option value="memory" ${memoryType==="memory"?"selected":""}>生活回忆</option><option value="archive" ${memoryType==="archive"?"selected":""}>目标归档</option></select>
    </div>
    <button class="btn primary" data-form="memory"><i data-lucide="plus"></i>记下回忆</button>
  </div>
  <section class="memory-grid">${visible.map(memory=>memory.kind==="growth_archive"
    ?growthArchiveCard(memory)
    :`<article class="card memory-card ${memory.pinned?"pinned":""}">
      ${memoryCover(memory)}
      <div class="memory-copy" data-memory-detail="${escapeHtml(memory.id)}" role="button" tabindex="0" aria-label="查看回忆详情"><div class="memory-meta"><time>${escapeHtml(memory.date||"")}</time>${memory.place?`<button data-memory-place-filter="${escapeHtml(memory.place)}"><i data-lucide="map-pin"></i>${escapeHtml(memory.place)}</button>`:""}</div>
      <h2>${escapeHtml(memory.title)}</h2>${memory.text?`<p>${escapeHtml(memory.text)}</p>`:""}
      <div class="memory-foot"><span>${owner(memory.createdBy||"a")}记录</span><div class="row-actions"><button class="icon-btn compact" data-edit-memory="${memory.id}" title="编辑"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-memory="${memory.id}" title="删除"><i data-lucide="trash-2"></i></button></div></div></div>
    </article>`).join("")||'<article class="card empty-state memory-empty"><i data-lucide="images"></i><h2>这里还没有回忆</h2><p>一句话也可以成为以后想回看的日子。</p><button class="btn primary" data-form="memory"><i data-lucide="plus"></i>记下第一段回忆</button></article>'}</section>`;
}
function plainTextFromHtml(value=""){
  const div=document.createElement("div");
  div.innerHTML=value;
  return div.textContent||"";
}
function notePreviewHtml(value=""){
  const preview=document.createElement("div");
  preview.innerHTML=sanitizeNoteHtml(value);
  preview.querySelectorAll("[data-note-media-id]").forEach(element=>element.remove());
  preview.querySelectorAll("[data-note-checkbox]").forEach(checkbox=>{
    checkbox.contentEditable="false";
    checkbox.textContent=checkbox.dataset.noteCheckbox==="true"?"☑":"☐";
  });
  return preview.innerHTML;
}
function noteAttachmentImages(note){
  const images=(note.attachments||[]).filter(isVisualMedia);
  if(!images.length)return "";
  return `<div class="shared-note-images">${images.slice(0,4).map((image,index)=>{
    const path=image.thumbPath||image.path||"";
    const url=image.thumbUrl||image.url||"";
    const source=cachedSource(image.localThumbUrl,path,url);
    return `<button type="button" data-lightbox="${escapeHtml(image.url||"")}" data-lightbox-path="${escapeHtml(image.path||"")}" aria-label="查看笔记图片 ${index+1}"><img src="${escapeHtml(source)}"${cacheAttributes(path,url)} alt=""></button>`;
  }).join("")}${images.length>4?`<span class="shared-note-images-more">+${images.length-4}</span>`:""}</div>`;
}
function notesPage(){
  const query=noteSearch.trim().toLowerCase();
  const notes=[...(state.notes||[])].filter(note=>
    !query||`${note.title} ${plainTextFromHtml(note.content)} ${(note.tags||[]).join(" ")}`.toLowerCase().includes(query)
  ).sort((a,b)=>Number(Boolean(b.pinned))-Number(Boolean(a.pinned))||String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt)));
  return `<div class="toolbar note-page-toolbar"><label class="note-search"><i data-lucide="search"></i><input value="${escapeHtml(noteSearch)}" placeholder="搜索标题、正文或标签" data-note-search></label><button class="btn primary" data-form="note"><i data-lucide="plus"></i>新建笔记</button></div>
  <section class="note-grid">${notes.map(item=>`<article class="card shared-note ${item.pinned?"pinned":""}" data-open-note="${item.id}">
    <div class="shared-note-head"><i data-lucide="notebook-pen"></i><div><h2>${escapeHtml(item.title)}</h2><time>${fullDateTimeLabel(item.updatedAt||item.createdAt)}</time></div></div>
    <div class="shared-note-preview">${notePreviewHtml(item.content)}</div>
    ${noteAttachmentImages(item)}
    ${(item.tags||[]).length?`<div class="note-tags">${item.tags.map(tag=>`<span>${escapeHtml(tag)}</span>`).join("")}</div>`:""}
    <div class="shared-note-foot">${(item.attachments||[]).length?`<small><i data-lucide="paperclip"></i>${item.attachments.length} 个附件</small>`:""}<div class="shared-note-actions"><button class="icon-btn compact" data-edit-note="${item.id}" title="编辑"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-note="${item.id}" title="删除"><i data-lucide="trash-2"></i></button></div></div>
  </article>`).join("")||'<article class="card empty-state note-empty"><i data-lucide="notebook-pen"></i><h2>还没有共享笔记</h2><p>适合保存菜谱、饮品做法和两个人都会用到的清单。</p><button class="btn primary" data-form="note"><i data-lucide="plus"></i>新建笔记</button></article>'}</section>`;
}
function messagesPage(){
  const notes=[...(state.messages||[])].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  const emptyNotes=state.messages.length
    ?'<article class="card empty-state"><i data-lucide="messages-square"></i><h2>留言暂时没有显示</h2></article>'
    :'<article class="card empty-state"><i data-lucide="messages-square"></i><h2>留言板还是空的</h2><p>写下第一句值得以后再看的话。</p><button class="btn primary" data-form="message"><i data-lucide="pen-line"></i>写留言</button></article>';
  return `<div class="toolbar messages-toolbar"><div class="filters">${[["messages","留言板"],["letters","未来信箱"]].map(([value,label])=>`<button class="filter ${messageView===value?"active":""}" data-message-view="${value}">${label}</button>`).join("")}</div><button class="btn primary" data-form="${messageView==="letters"?"future":"message"}"><i data-lucide="${messageView==="letters"?"mail-plus":"pen-line"}"></i>${messageView==="letters"?"写一封信":"写留言"}</button></div>
  ${messageView==="letters"?`<section class="messages-lower">${futureLettersView()}<article class="card pad messages-lower-card memories-card"><div class="card-head"><div><h2>回忆时间轴</h2><p>按时间展示亲手记下的生活回忆</p></div></div>${memoriesTimeline()}</article></section>`:`<section class="message-grid message-only-grid">${notes.map(note).join("")||emptyNotes}</section>`}`;
}
function futureLettersView(){
  const letters=state.futureLetters.slice().sort((a,b)=>a.openDate.localeCompare(b.openDate));
  return `<article class="card pad messages-lower-card future-card future-page-card"><div class="card-head"><div><h2>未来信箱</h2><p>在指定日期自动公开</p></div></div><div class="future-list messages-lower-scroll">${letters.map(letter=>{
    const daysLeft=Math.ceil((dateFromLocal(letter.openDate)-dateFromLocal(today()))/86400000);
    const unlocked=daysLeft<=0;
    const canRead=letter.receiver==="shared"||letter.receiver===currentOwnerKey();
    const readable=unlocked&&canRead&&Boolean(letter.text);
    const status=!unlocked?`${daysLeft}天后`:!canRead?"仅收件人可打开":readable?"可以打开":"同步后打开";
    return `<div class="future-letter ${readable?"unlocked":""}"><i class="${unlocked?"green":"coral"}"><svg data-lucide="${unlocked?"mail-open":"mail"}"></svg></i><div class="future-letter-copy"><strong>${escapeHtml(letter.title)}</strong><p>${unlocked?`公开日期：${letter.openDate}`:`将在 ${letter.openDate} 公开`}</p></div><span class="future-letter-status">${status}</span><div class="future-letter-actions">${readable?`<button class="btn outline small-btn" data-open-letter="${letter.id}">打开</button>`:""}<button class="icon-btn compact" data-edit-letter="${letter.id}" title="编辑信件"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-letter="${letter.id}" title="删除信件"><i data-lucide="trash-2"></i></button></div></div>`;
  }).join("")||'<div class="empty-inline">还没有写给未来的信。</div>'}</div></article>`;
}
function note(n){
  const replies=n.replies||[];
  const images=n.images||[];
  const gallery=images.length?`<div class="message-gallery ${images.length===1?"single":""}">${images.map((image,index)=>{
    const thumbPath=image.thumbPath||image.path||"";
    const thumbUrl=image.thumbUrl||image.url||"";
    return `<button type="button" data-lightbox="${escapeHtml(image.url||"")}" data-lightbox-path="${escapeHtml(image.path||"")}" aria-label="查看第${index+1}张图片"><img src="${escapeHtml(cachedSource(image.localThumbUrl,thumbPath,thumbUrl))}"${cacheAttributes(thumbPath,thumbUrl)} alt="留言附图"></button>`;
  }).join("")}</div>`:"";
  return `<article class="card note ${n.pinned?"pinned":""}"><div class="note-head">${memberAvatar(n.author,"avatar",`查看${owner(n.author)}的头像`)}<div><strong>${owner(n.author)} 留言</strong><time>${dateTimeLabel(n.createdAt)||n.date}</time></div><div class="row-actions note-actions"><button class="icon-btn compact" data-edit-message="${n.id}" title="编辑留言"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-message="${n.id}" title="删除留言"><i data-lucide="trash-2"></i></button></div></div><div class="note-body">${escapeHtml(n.text)}</div>${gallery}${replies.length?`<div class="reply-list">${replies.map(reply=>`<div class="reply-item">${memberAvatar(reply.author,"avatar",`查看${owner(reply.author)}的头像`)}<div class="reply-copy"><b>${owner(reply.author)}</b><p>${escapeHtml(reply.text)}</p><time>${dateTimeLabel(reply.createdAt)||reply.date}</time></div><div class="row-actions"><button class="icon-btn compact" data-edit-reply="${n.id}:${reply.id}" title="编辑回应"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-reply="${n.id}:${reply.id}" title="删除回应"><i data-lucide="trash-2"></i></button></div></div>`).join("")}</div>`:""}<div class="note-foot"><button class="reaction" data-like="${n.id}">♡ 喜欢 ${n.likes||0}</button><button class="reaction" data-reply="${n.id}"><i data-lucide="message-circle"></i> 回应${replies.length?` ${replies.length}`:""}</button></div></article>`;
}
function morePage(){
  const links=[
    {route:"memories",icon:"images",title:"生活回忆",subtitle:"照片、视频和一起走过的日子"},
    {route:"notes",icon:"notebook-pen",title:"共享笔记",subtitle:"菜谱、清单和常用内容"},
    {route:"health",icon:"moon-star",title:"健康作息",subtitle:"睡眠月报和作息回顾"},
    {route:"finance",icon:"wallet-cards",title:"生活记账",subtitle:"支出、预算和月度观察"},
    {route:"messages",icon:"messages-square",title:"留言与信箱",subtitle:"留言板和写给未来的信"},
    {account:true,icon:"circle-user-round",title:"账号与同步",subtitle:"个人信息、数据备份和同步"}
  ];
  return `<section class="more-grid">${links.map(item=>`<button class="more-link" ${item.account?"data-account-open":`data-route="${item.route}"`}><i data-lucide="${item.icon}"></i><span><strong>${item.title}</strong><small>${item.subtitle}</small></span></button>`).join("")}</section>`;
}

const forms = {
  quote:{k:"首页设置",t:"设置首页名言",s:"保存名言",f:[
    ["quoteMode","更换方式","select","",["daily:每天自动更换","manual:使用自己的名言"],1],
    ["customQuote","自己的名言","textarea","写一句属于你们的话","",0,"full"]],
    submit:d=>{state.quoteMode=d.quoteMode;state.customQuote=d.customQuote.trim()||state.customQuote;save(d.quoteMode==="daily"?"已开启每日自动更换":"首页名言已保存")}},
  homePhoto:{k:"首页相册",t:"上传照片或短视频",s:"保存到相册",f:[
    ["title","标题","text","例如：十一月的周末","",1],
    ["date","拍摄日期","date","",today(),1],
    ["caption","地点或说明","text","例如：北京 · 未名湖畔","",0,"full"],
    ["photoFile","选择照片或30秒内视频","mediafile","选择图片或短视频","",1,"full"]],
    submit:async d=>{
      const input=document.querySelector('#record-form [name="photoFile"]');
      const media=(await resolveImages(preparedFiles.get(input)||[],"shared"))[0];
      delete d.photoFile;
      if(media){
        const current={...d,id:`photo-${id()}`};
        Object.assign(current,{
          createdAt:timestamp(),
          createdBy:currentOwnerKey(),
          kind:media.kind||"image",
          path:media.path,
          url:media.url,
          thumbPath:media.thumbPath,
          thumbUrl:media.thumbUrl,
          localThumbUrl:media.localThumbUrl||media.thumbUrl||"",
          offlineId:media.offlineId,
          pendingUpload:Boolean(media.pendingUpload),
          visibility:"shared"
        });
        state.homePhotos=uniqueHomePhotos([current,...(state.homePhotos||[]),state.homePhoto]);
        if(current.kind!=="video")state.homePhoto=current;
      }
      await persistNow(media?.kind==="video"?"视频已加入相册":"照片已加入相册");
    }},
  memory:{k:"生活回忆",t:"记下一段回忆",s:"保存回忆",f:[
    ["title","一句话标题","text","例如：第二次一起看雪","",0],
    ["date","日期","date","",today(),1],
    ["place","地点","text","例如：北京 · 颐和园","",0],
    ["pinned","重要回忆","select","",["false:普通回忆","true:置顶收藏"],1],
    ["text","想补充的话","textarea","例如：那天天气很好，我们慢慢走了很久","",0,"full"],
    ["mediaFiles","照片或短视频","mediafiles","可一次选择多张照片或30秒内视频","",0,"full"]],
    submit:async d=>{
      const input=document.querySelector('#record-form [name="mediaFiles"]');
      const existing=state.memories.find(item=>item.id===d.contextId);
      const originalMedia=existing?.media||[];
      const keptMedia=existing?activeMemoryMedia:originalMedia;
      const media=[...keptMedia,...await resolveImages(preparedFiles.get(input)||[],"shared")];
      const title=d.title.trim()||d.text.trim().split(/\s+/).join(" ").slice(0,32)||(media.length?"一段生活回忆":"");
      if(!title)throw new Error("请写一句回忆，或添加照片、视频");
      d.title=title;
      delete d.contextId;delete d.mediaFiles;
      d.pinned=d.pinned==="true";
      if(existing){
        const keptIds=new Set(keptMedia.map(item=>item.id));
        removeCloudMedia(originalMedia.filter(item=>!keptIds.has(item.id)));
        const removed=originalMedia.filter(item=>!keptIds.has(item.id));
        if(removed.length){
          const removedIds=new Set(removed.map(item=>item.id));
          const removedPaths=new Set(removed.map(item=>item.path).filter(Boolean));
          const removedAlbumPhotos=(state.homePhotos||[]).filter(photo=>
            photo.sourceMemoryId===existing.id
            &&(removedIds.has(photo.id)||removedPaths.has(photo.path))
          );
          for(const photo of removedAlbumPhotos){
            queueCloudDelete("home_photo",String(photo.id||photo.path||photo.url));
          }
          state.homePhotos=(state.homePhotos||[]).filter(photo=>photo.sourceMemoryId!==existing.id
            ||(!removedIds.has(photo.id)&&!removedPaths.has(photo.path)));
          if(state.homePhoto?.sourceMemoryId===existing.id
            &&(removedIds.has(state.homePhoto.id)||removedPaths.has(state.homePhoto.path))){
            state.homePhoto=state.homePhotos.find(photo=>photo.kind!=="video")||clone(demo.homePhoto);
          }
        }
        Object.assign(existing,d,{media,updatedAt:timestamp()});
      }else{
        state.memories.unshift({id:id(),...d,media,createdAt:timestamp(),createdBy:currentOwnerKey(),visibility:"shared"});
      }
      for(const item of media){
        if(item.kind!=="image"&&item.kind!=="video")continue;
        const albumItem={
          id:`memory-media-${id()}`,title:d.title,caption:d.place||"来自生活回忆",date:d.date,
          createdAt:timestamp(),createdBy:currentOwnerKey(),sourceMemoryId:existing?.id||state.memories[0]?.id,
          ...item
        };
        state.homePhotos=uniqueHomePhotos([albumItem,...(state.homePhotos||[])]);
        if(item.kind==="image"&&!state.homePhoto?.path)state.homePhoto=albumItem;
      }
      activeMemoryMedia=[];
      save(existing?"回忆已修改":"回忆已经收好");
    }},
  task:{k:"计划与待办",t:"新增一项计划",s:"保存计划",f:[
    ["title","标题","text","例如：预约周末摄影棚","",1],
    ["owner","负责人","select","",["shared:共同","a:月","b:亮"],1],["type","计划类型","select","",["日计划:日计划","月计划:月计划"],1],
    ["date","日期","date","",today(),1],
    ["priority","优先级","select","",["高:高","中:中","低:低"],1],["visibility","可见范围","select","",["shared:双方可见","private:仅自己"],1],
    ["note","备注","textarea","补充地点、准备事项或提醒方式","",0,"full"]],
    submit:d=>{
      const existing=state.tasks.find(item=>item.id===d.contextId);
      delete d.contextId;
      if(d.type==="月计划"&&d.date.length===7)d.date=`${d.date}-01`;
      if(existing)Object.assign(existing,d);
      else state.tasks.unshift({id:id(),...d,done:false,createdAt:timestamp(),completedAt:null});
      save(existing?"计划已修改":"计划已添加");
    }},
  wish:{k:"愿望墙",t:"许下一个新愿望",s:"收进愿望墙",f:[
    ["title","愿望名称","text","例如：一起去海边看日落","",1],["owner","提出人","select","",["a:月","b:亮","shared:共同"],1],
    ["date","预计时间","date","","2026-12-31",1],["budget","大致预算","number","0","",0],
    ["group","准备程度","select","",["ready:随时可以做","arrange:需要安排","long:长期愿望"],1],["visibility","可见范围","select","",["shared:双方可见","private:仅自己"],1],
    ["coverFile","封面图片","file","选择 JPG、PNG 或 WebP","",0,"full"]],
    submit:async d=>{
      const input=document.querySelector('#record-form [name="coverFile"]');
      const queued=[...(preparedFiles.get(input)||[])];
      const existing=state.wishes.find(item=>item.id===d.contextId);
      delete d.coverFile;delete d.contextId;d.budget=Number(d.budget||0);
      let wish=existing;
      if(existing){
        Object.assign(existing,d);
      }else{
        const createdAt=timestamp();
        const defaultCover=randomWishDefaultCover();
        wish={
          id:id(),...d,status:"刚刚许下",createdAt,
          activityCreatedAt:createdAt,createdBy:currentOwnerKey(),
          sortOrder:new Date(createdAt).getTime(),
          coverPath:null,cover:defaultCover,thumbPath:null,thumb:defaultCover,
          localThumbUrl:"",coverPendingUpload:false
        };
        state.wishes.unshift(wish);
        state.selectedWish=wish.id;
      }
      save(existing?"愿望已修改":"愿望已收好");
      if(queued.length){
        resolveImages(queued,d.visibility).then(mediaList=>{
          const media=mediaList[0];
          if(!media)return;
          Object.assign(wish,{
            coverPath:media.path,cover:media.url,
            thumbPath:media.thumbPath,thumb:media.thumbUrl||media.url,
            localThumbUrl:media.localThumbUrl||media.thumbUrl,
            coverOfflineId:media.offlineId,
            coverPendingUpload:Boolean(media.pendingUpload)
          });
          save("愿望封面已准备好");
          if(route==="wishes")render();
        }).catch(error=>toast(`愿望已保存，封面稍后可重新添加：${error.message}`));
      }
    }},
  goal:{k:"共同成长",t:"建立一个新目标",s:"建立目标",f:[
    ["title","目标名称","text","例如：一年一起读完 12 本书","",1],["category","栏目","select","",["阅读:阅读","健身:健身","摄影:摄影","演出:演出","自定义:自定义"],1],
    ["customCategory","自定义栏目名称","text","例如：烘焙、学琴、旅行","",0,"full custom-category-field"],
    ["owner","目标归属","select","",["shared:共同","a:月","b:亮"],1],
    ["target","目标数值","number","12","",1],["unit","单位","text","本、次、小时……","",1],
    ["start","开始日期","date","",today(),1,"date-field"],["end","结束日期","date","","2027-11-01",1,"date-field"]],
    submit:d=>{
      const existing=state.goals.find(item=>item.id===d.contextId);
      delete d.contextId;
      d.target=Number(d.target);
      d.customCategory=d.category==="自定义"?d.customCategory.trim():"";
      if(d.category==="自定义"&&!d.customCategory)throw new Error("请填写自定义栏目名称");
      d.tone=goalTone(d);
      if(existing){
        const previousOwner=existing.owner;
        const previousProgress=goalMemberProgress(existing);
        Object.assign(existing,d);
        if(d.owner==="shared"){
          existing.memberProgress=previousOwner==="shared"
            ?previousProgress
            :{a:Number(existing.current||0),b:Number(existing.current||0)};
          existing.current=Math.min(existing.memberProgress.a,existing.memberProgress.b);
        }else if(previousOwner==="shared"){
          existing.current=Math.max(0,previousProgress[d.owner]);
        }
        const archived=confirmCompletedGoalArchive(existing);
        save(archived?"目标已完成，已经归档到生活回忆":"目标已修改");
      }else{
        const createdAt=timestamp();
        state.goals.push({
          id:id(),...d,current:0,
          memberProgress:d.owner==="shared"?{a:0,b:0}:undefined,
          records:[],createdAt,activityCreatedAt:createdAt,createdBy:currentOwnerKey()
        });
        save("新目标已经建立");
      }
    }},
  progress:{k:"共同成长",t:"记录一次进展",s:"保存进展",f:[
    ["goalId","选择目标","select","",()=>state.goals.filter(g=>!g.archivedAt).map(g=>`${g.id}:${g.title}`),1],
    ["participant","本次进展","select","",["shared:共同","a:月","b:亮"],1,"progress-participant-field"],
    ["date","完成日期","date","",today(),1],
    ["amount","本次完成","number","例如：1","",1],["note","进展备注","textarea","例如：读完第三章，共 50 页","",0,"full"],
    ["imageFiles","进展照片","files","可一次选择多张图片","",0,"full"]],
    submit:async d=>{
      const input=document.querySelector('#record-form [name="imageFiles"]');
      const newImages=await resolveImages(preparedFiles.get(input)||[],state.goals.find(item=>item.id===d.goalId)?.visibility||"shared");
      const goal=state.goals.find(item=>item.id===d.goalId);
      if(!goal)return;
      const existing=goal.records.find(item=>item.id===d.contextId);
      const amount=Number(d.amount);
      delete d.contextId;delete d.imageFiles;
      const participant=progressParticipant(goal,d.participant);
      let message="";
      if(existing){
        const keptIds=new Set(activeFormMedia.map(item=>item.id));
        removeCloudMedia((existing.images||[]).filter(item=>!keptIds.has(item.id)));
        applyGoalProgress(goal,progressParticipant(goal,existing.participant),-Number(existing.amount));
        applyGoalProgress(goal,participant,amount);
        Object.assign(existing,{
          date:d.date,amount,note:d.note,participant,updatedAt:timestamp()
        });
        existing.images=[...activeFormMedia,...newImages];
        message="进展已修改";
      }else{
        applyGoalProgress(goal,participant,amount);
        goal.records.push({id:id(),date:d.date,createdAt:timestamp(),amount,note:d.note,participant,images:newImages});
        message="进展已记录";
      }
      if(confirmCompletedGoalArchive(goal))message=goal.owner==="shared"
        ?"两个人都完成了目标，已经归档到生活回忆"
        :`${owner(goal.owner)}完成了目标，已经归档到生活回忆`;
      save(message);
      activeFormMedia=[];
    }},
  expense:{k:"生活记账",t:"记录月度支出",s:"保存支出",f:[
    ["month","记录月份","month","",financeMonth,1],["amount","月度金额","number","0.00","",1],
    ["category","分类","select","",["餐饮:餐饮","交通:交通","购物:购物","生活:生活","旅行:旅行","娱乐:娱乐","爱好:爱好","健康:健康","其他:其他"],1],
    ["scope","支出范围","select","",["共同支出:共同支出","个人支出:个人支出"],1],
    ["owner","支出归属","select","",["a:月","b:亮"],1],["note","备注","text","例如：本月餐饮汇总","",0,"full"]],
    submit:d=>{
      const existing=state.expenses.find(item=>item.id===d.contextId);
      delete d.contextId;d.amount=Number(d.amount);
      if(existing)Object.assign(existing,d);
      else state.expenses.push({id:id(),...d,createdAt:timestamp()});
      financeMonth=d.month;financeAnnual=false;
      save(existing?"月度支出已修改":"月度支出已记录");
    }},
  budget:{k:"生活记账",t:"设置共同预算",s:"保存预算",f:[
    ["month","预算月份","month","",financeMonth,1],
    ["amount","共同预算金额","number","例如：5000",state.financeBudgets?.[financeMonth]||"",1]],
    submit:async d=>{state.financeBudgets[d.month]=Number(d.amount);financeMonth=d.month;financeAnnual=false;await persistNow("共同预算已保存")}},
  message:{k:"共享留言板",t:"给对方留句话",s:"发布留言",f:[
    ["author","留言人","select","",["a:月","b:亮"],1],["pinned","是否置顶","select","",["false:普通留言","true:固定在顶部"],1],
    ["text","留言内容","textarea","写下一句值得以后再看的话","",1,"full"],["imageFiles","附加图片","files","可一次选择多张图片","",0,"full"]],
    submit:async d=>{const input=document.querySelector('#record-form [name="imageFiles"]');d.visibility="shared";const images=await resolveImages(preparedFiles.get(input)||[],d.visibility);const existing=state.messages.find(item=>item.id===d.contextId);delete d.imageFiles;delete d.contextId;if(existing){const keptIds=new Set(activeFormMedia.map(item=>item.id));removeCloudMedia((existing.images||[]).filter(item=>!keptIds.has(item.id)));Object.assign(existing,d,{pinned:d.pinned==="true",images:[...activeFormMedia,...images]});await persistNow("留言已修改")}else{const createdAt=timestamp();state.messages.unshift({id:id(),...d,images,pinned:d.pinned==="true",createdAt,date:dateTimeLabel(createdAt),likes:0,replies:[]});await persistNow("留言已发布")}activeFormMedia=[]}},
  reply:{k:"留言回应",t:"回应这条留言",s:"发布回应",f:[
    ["author","回应人","select","",["a:月","b:亮"],1],
    ["text","回应内容","textarea","写一句简短回应","",1,"full"]],
    submit:async d=>{const message=state.messages.find(item=>item.id===d.messageId);if(message){message.replies=message.replies||[];const existing=message.replies.find(reply=>reply.id===d.contextId);if(existing)Object.assign(existing,{author:d.author,text:d.text,updatedAt:timestamp()});else{const createdAt=timestamp();message.replies.push({id:id(),author:d.author,text:d.text,createdAt,updatedAt:createdAt,date:dateTimeLabel(createdAt)})}}await persistNow("回应已保存")}},
  sleep:{k:"健康作息",t:"填写睡眠月报",s:"保存月报",f:[
    ["owner","作息归属","select","",["a:月","b:亮"],1],
    ["month","记录月份","month","","",1],["bedtime","日均入睡时间","time","","",1],
    ["wake","日均醒来时间","time","","",1],["duration","日均睡眠时长","number","小时","",1],
    ["nap","日均零星小睡","number","小时","",0],["quality","自评睡眠质量","select","",[":请选择","很好:很好","良好:良好","一般:一般","较差:较差"],1],
    ["energy","这个月精神状态如何","textarea","例如：整体稳定，月底稍有疲惫","",0,"full"],
    ["note","本月影响作息的事情","textarea","例如：出差、加班、旅行","",0,"full"],["next","下个月准备调整什么","textarea","写一个容易做到的小改变","",0,"full"]],
    submit:d=>{
      const report={...d,duration:Number(d.duration),nap:Number(d.nap||0)};
      state.sleepReports=state.sleepReports||[];
      const existing=state.sleepReports.find(item=>item.month===report.month&&(item.owner||"a")===report.owner);
      if(existing)Object.assign(existing,report);
      else{
        report.activityCreatedAt=timestamp();
        report.createdBy=currentOwnerKey();
        state.sleepReports.push(report);
      }
      state.sleep=existing||report;
      healthMonth=report.month;healthOwner=report.owner;
      save(existing?"睡眠月报已修改":"睡眠月报已保存");
    }},
  intimacy:{k:"亲密日历",t:"记下这一天",s:"留下小心心",f:[
    ["type","记录类型","select","",["heart:留下小心心","moment:记一件小事","period:生理期"],1,"intimacy-type-field"],
    ["date","纪念日期","date","",today(),1,"intimacy-start-field"],
    ["endDate","结束日期","date","",today(),0,"date-field intimacy-end-field"],
    ["note","一句悄悄话","textarea","例如：晚风很轻，我们牵着手慢慢走回了家","",0,"full intimacy-note-field"]],
    submit:async d=>{
      const type=d.type||"heart";
      if(type==="period"&&d.endDate<d.date)throw new Error("结束日期不能早于开始日期");
      const existing=state.intimacy.find(item=>item.id===d.contextId)
        ||(type==="heart"?state.intimacy.find(item=>item.date===d.date&&(item.type||"heart")==="heart"):null);
      delete d.contextId;
      if(type!=="period")delete d.endDate;
      if(existing){
        Object.assign(existing,d,{type,visibility:"shared"});
      }else{
        const recordId=type==="heart"?`intimacy:${d.date}`:`intimacy-${type}-${id()}`;
        state.intimacy.push({id:recordId,...d,type,visibility:"shared"});
      }
      intimacyMonth=d.date.slice(0,7);
      animateHeartDate=type==="heart"?d.date:"";
      save(type==="heart"?"已经留下这颗心":"记录已保存");
    }},
  future:{k:"未来信箱",t:"写一封未来的信",s:"封存这封信",f:[
    ["title","信件标题","text","例如：写给下一个纪念日","",1],
    ["author","写信人","select","",["a:月","b:亮"],1],["receiver","收件人","select","",["a:月","b:亮","shared:我们两个人"],1],
    ["openDate","公开日期","date","",localDateString(addDays(new Date(),30)),1,"date-field"],
    ["text","信件内容","textarea","到那一天，想让对方读到什么？","",1,"full"]],
    submit:async d=>{
      const existing=state.futureLetters.find(item=>item.id===d.contextId);
      delete d.contextId;
      if(existing){
        Object.assign(existing,d,{_pendingAction:existing._pendingAction==="create"?"create":"update"});
        save("未来信件已修改");
      }else{
        const letter={id:id(),...d,createdAt:timestamp(),visibility:"shared",_pendingAction:"create"};
        state.futureLetters.push(letter);
        save("信件已封存，到指定日期且由收件人登录后才能打开");
      }
    }}
};

function openForm(type,preset={}){
  const cfg=forms[type];if(!cfg)return;
  if(type==="memory")activeMemoryMedia=uniqueSavedMedia((preset.media||[]).map(item=>({...item})));
  if(type==="progress"||type==="message")activeFormMedia=uniqueSavedMedia((preset.images||[]).map(item=>({...item})));
  const editingTask=type==="task"&&Boolean(preset.contextId);
  const editingGoal=type==="goal"&&Boolean(preset.contextId);
  const editingWish=type==="wish"&&Boolean(preset.contextId);
  document.querySelector("#form-kicker").textContent=cfg.k;
  document.querySelector("#form-title").textContent=editingTask?"修改计划":editingGoal?"编辑目标":editingWish?"编辑愿望":cfg.t;
  document.querySelector("#form-submit").textContent=editingTask||editingWish?"保存修改":editingGoal?"保存目标":cfg.s;
  document.querySelector("#form-fields").innerHTML=cfg.f.map(f=>field(f,preset)).join("");
  document.querySelector("#record-form").dataset.type=type;
  document.querySelector("#record-form").dataset.contextId=preset.contextId||"";
  document.querySelector("#record-form").dataset.messageId=preset.messageId||"";
  if(editingWish){
    const wish=state.wishes.find(item=>String(item.id)===String(preset.contextId));
    const input=document.querySelector('#record-form [name="coverFile"]');
    const host=input?.parentElement.querySelector(".image-previews");
    if(wish&&host){
      const thumbPath=wish.thumbPath||wish.coverPath||"";
      const thumbUrl=wish.thumb||wish.cover||"";
      const source=cachedSource(wish.localThumbUrl,thumbPath,thumbUrl,EMPTY_IMAGE);
      host.innerHTML=`<div class="image-preview current-wish-cover">
        <button type="button" class="saved-media-thumb" data-lightbox="${escapeHtml(wish.cover||"")}" data-lightbox-path="${escapeHtml(wish.coverPath||"")}" aria-label="查看当前愿望封面大图"><img src="${escapeHtml(source)}"${cacheAttributes(thumbPath,thumbUrl)} alt="当前愿望封面"></button>
        <div><strong>当前封面</strong></div>
      </div>`;
    }
  }
  const deleteButton=document.querySelector("#form-delete");
  deleteButton.hidden=!editingTask;
  deleteButton.dataset.taskId=editingTask?preset.contextId:"";
  document.querySelector("#form-dialog").showModal();
  if(type==="goal")syncCustomCategoryField();
  if(type==="progress")syncProgressParticipantField(preset.participant);
  if(type==="task")syncTaskDateField();
  if(type==="intimacy"){
    const endInput=document.querySelector('#record-form [name="endDate"]');
    if(endInput)endInput.dataset.autoPeriodEnd=preset.endDate?"false":"true";
    syncIntimacyEndDate();
    syncIntimacyForm();
  }
  if(type==="memory")renderSavedMedia(document.querySelector("#form-fields .saved-media-list"),activeMemoryMedia,"memory");
  if(type==="progress"||type==="message")renderSavedMedia(document.querySelector("#form-fields .saved-media-list"),activeFormMedia,"record");
  if(editingWish)hydrateVisibleMedia(document.querySelector("#form-fields .current-wish-cover")).catch(()=>{});
  configureContentTextareas(type);
  icons();
}
function resizeContentTextarea(textarea){
  if(!textarea)return;
  textarea.style.height="auto";
  const maximum=Math.max(180,Math.min(420,Math.floor(window.innerHeight*.48)));
  const height=Math.min(maximum,Math.max(132,textarea.scrollHeight+2));
  textarea.style.height=`${height}px`;
  textarea.style.overflowY=textarea.scrollHeight>maximum?"auto":"hidden";
}
function configureContentTextareas(type){
  const fieldNames={
    memory:["text"],
    progress:["note"],
    future:["text"]
  }[type]||[];
  for(const name of fieldNames){
    const textarea=document.querySelector(`#record-form textarea[name="${name}"]`);
    if(!textarea)continue;
    textarea.classList.add("content-auto-grow");
    requestAnimationFrame(()=>resizeContentTextarea(textarea));
  }
}
function field(f,preset){
  const [name,label,type,placeholder,raw,required,layout]=f;
  const value=preset[name]??((Array.isArray(raw)||typeof raw==="function")?"":raw||"");
  const opts=typeof raw==="function"?raw():raw;
  let control;
  if(type==="select") control=`<select name="${name}" ${required?"required":""}>${opts.map(o=>{const cut=o.indexOf(":"),v=o.slice(0,cut),l=o.slice(cut+1);return `<option value="${v}" ${String(value)===v?"selected":""}>${l}</option>`}).join("")}</select>`;
  else if(type==="textarea")control=`<textarea name="${name}" placeholder="${placeholder}" ${required?"required":""}>${value}</textarea>`;
  else if(type==="file")control=`<input name="${name}" type="file" accept="image/jpeg,image/png,image/webp" ${required?"required":""}><div class="image-previews" data-preview-for="${name}"></div>`;
  else if(type==="files")control=`<input name="${name}" type="file" accept="image/jpeg,image/png,image/webp" multiple ${required?"required":""}><div class="saved-media-list"></div><div class="image-previews" data-preview-for="${name}"></div>`;
  else if(type==="mediafile")control=`<input name="${name}" type="file" accept="image/*,video/*" ${required?"required":""}><div class="image-previews" data-preview-for="${name}"></div>`;
  else if(type==="mediafiles")control=`<input name="${name}" type="file" accept="image/*,video/*" multiple ${required?"required":""}><div class="saved-media-list"></div><div class="image-previews" data-preview-for="${name}"></div>`;
  else control=`<input name="${name}" type="${type}" placeholder="${placeholder}" value="${value}" ${type==="number"?'step="0.1"':""} ${required?"required":""}>`;
  const fieldClass=name==="date"?"date-field":"";
  if(["file","files","mediafile","mediafiles"].includes(type)){
    return `<div class="field upload-field ${fieldClass} ${layout||""}"><span>${label}</span>${control}</div>`;
  }
  return `<label class="field ${fieldClass} ${layout||""}"><span>${label}</span>${control}</label>`;
}
function syncCustomCategoryField(){
  const form=document.querySelector("#record-form");
  const category=form?.querySelector('[name="category"]');
  const field=form?.querySelector(".custom-category-field");
  if(!category||!field)return;
  const show=category.value==="自定义";
  field.hidden=!show;
  const input=field.querySelector("input");
  if(input)input.required=show;
}
function syncProgressParticipantField(preferred=""){
  const form=document.querySelector("#record-form");
  const goalId=form?.querySelector('[name="goalId"]')?.value;
  const participant=form?.querySelector('[name="participant"]');
  const field=participant?.closest(".progress-participant-field");
  const goal=state.goals.find(item=>item.id===goalId);
  if(!participant||!field||!goal)return;
  const shared=goal.owner==="shared";
  field.hidden=!shared;
  participant.disabled=!shared;
  participant.required=shared;
  if(shared){
    participant.value=["shared","a","b"].includes(preferred)?preferred:(participant.value||"shared");
  }else{
    participant.value=goal.owner;
  }
}
function syncIntimacyForm(){
  const form=document.querySelector('#record-form[data-type="intimacy"]');
  if(!form)return;
  const type=form.querySelector('[name="type"]')?.value||"heart";
  const startField=form.querySelector(".intimacy-start-field");
  const endField=form.querySelector(".intimacy-end-field");
  const noteField=form.querySelector(".intimacy-note-field");
  const startLabel=startField?.querySelector("span");
  const noteLabel=noteField?.querySelector("span");
  const noteInput=noteField?.querySelector("textarea");
  const endInput=endField?.querySelector("input");
  if(startLabel)startLabel.textContent=type==="heart"?"纪念日期":type==="period"?"开始日期":"日期";
  if(noteLabel)noteLabel.textContent=type==="heart"?"一句悄悄话":"内容";
  if(noteInput)noteInput.placeholder=type==="heart"
    ?"可以不写，只有你们两个人能看到"
    :type==="period"
      ?"例如：今天有点不舒服，想早点休息"
      :"例如：晚风很轻，我们牵着手慢慢走回了家";
  if(endField)endField.hidden=type!=="period";
  if(endInput)endInput.required=type==="period";
  document.querySelector("#form-submit").textContent=type==="heart"?"留下小心心":"保存记录";
}
function syncIntimacyEndDate(){
  const form=document.querySelector('#record-form[data-type="intimacy"]');
  const startInput=form?.querySelector('[name="date"]');
  const endInput=form?.querySelector('[name="endDate"]');
  if(!startInput||!endInput||endInput.dataset.autoPeriodEnd==="false")return;
  endInput.value=localDateString(addDays(dateFromLocal(startInput.value||today()),5));
}
function syncTaskDateField(){
  const form=document.querySelector("#record-form");
  const type=form?.querySelector('[name="type"]');
  const dateInput=form?.querySelector('[name="date"]');
  if(!type||!dateInput)return;
  const monthly=type.value==="月计划";
  const current=String(dateInput.value||today());
  dateInput.type=monthly?"month":"date";
  dateInput.value=monthly?current.slice(0,7):(current.length===7?`${current}-01`:current);
  dateInput.closest(".field")?.querySelector("span")?.replaceChildren(document.createTextNode(monthly?"月份":"日期"));
}

function openAccountDialog(){
  const dialog=document.querySelector("#account-dialog");
  const content=document.querySelector("#account-content");
  const status=window.CloudStore?.status()||cloudStatus;
  document.querySelector("#account-title").textContent="情侣空间";

  if(!status.configured){
    const isCloudBase=status.provider==="cloudbase";
    content.innerHTML=`<div class="account-section"><div class="setup-banner"><i data-lucide="database"></i><div><strong>尚未配置${isCloudBase?"腾讯云":"Supabase"}</strong><p>请按照本版本的部署说明填写 <code>config.js</code>。完成后即可使用后台预设的月、亮两个私人账号，在手机和电脑上登录同步。</p></div></div><div class="privacy-panel"><h3>正式版数据放在哪里？</h3><p>账号和生活记录保存在你的${isCloudBase?"腾讯云 CloudBase":"Supabase"}数据库；头像和生活图片保存在私有对象存储；浏览器只保留必要的离线缓存。</p></div></div>`;
  }else if(!status.signedIn){
    const cloudbase=status.provider==="cloudbase";
    const usernamePattern=cloudbase?"[A-Za-z][A-Za-z0-9_-]{2,23}":"[A-Za-z0-9_]{3,24}";
    content.innerHTML=`<form id="auth-form" class="account-form"><label>用户名<input name="username" pattern="${usernamePattern}" placeholder="用户名" autocomplete="username" required></label><label>密码<input name="password" type="password" minlength="8" autocomplete="current-password" required></label><button class="btn primary" type="submit">登录</button><p class="form-note">私人空间不开放注册。</p></form>`;
  }else if(!status.membership){
    content.innerHTML=`<div class="account-section">${profileSummary(status)}${profileForm(status)}<div class="space-actions"><form id="create-space-form" class="account-form"><h3>创建情侣空间</h3><label>空间名称<input name="name" value="我们的生活空间" required></label><label>在一起的日期<input name="togetherSince" type="date" value="${state.togetherSince}"></label><button class="btn primary" type="submit">创建并生成邀请码</button></form><form id="join-space-form" class="account-form"><h3>加入对方的空间</h3><label>邀请码<input name="code" placeholder="8位邀请码" maxlength="12" required></label><button class="btn outline" type="submit">加入空间</button></form></div><button class="btn ghost" type="button" data-account-action="refresh-space"><i data-lucide="refresh-cw"></i>我已经创建过，重新读取已有空间</button><button class="text-button" data-account-action="logout">退出登录</button></div>`;
  }else{
     content.innerHTML=`<div class="account-section">${profileSummary(status,true)}${profileForm(status)}<div class="backup-panel"><div><h3>本地备份与服务器迁移</h3><p>导出的文件包含生活记录和已上传图片，不包含账号密码。可导入 Supabase 或腾讯云版本。</p></div><div class="backup-actions"><button class="btn outline" type="button" data-account-action="export-backup"><i data-lucide="download"></i>导出完整备份</button><label class="btn ghost import-button"><i data-lucide="upload"></i>导入备份<input id="backup-file" type="file" accept=".json,.couple-backup.json,application/json"></label></div></div><button class="btn outline" data-account-action="sync"><i data-lucide="refresh-cw"></i>立即同步</button><button class="text-button" data-account-action="logout">退出登录</button></div>`;
  }
  if(!window.AppNative?.isNative){
    const section=content.querySelector(".account-section")||content;
    const logout=section.querySelector('[data-account-action="logout"]');
    const download='<button class="btn outline" type="button" data-account-action="download-app"><i data-lucide="download"></i>下载手机 App</button>';
    if(logout)logout.insertAdjacentHTML("beforebegin",download);
    else section.insertAdjacentHTML("beforeend",download);
  }
  if(!dialog.open){
    accountPageScrollY=window.scrollY;
    document.documentElement.classList.add("account-page-locked");
    document.body.classList.add("account-page-locked");
    document.body.style.top=`-${accountPageScrollY}px`;
    dialog.showModal();
  }
  icons();
  hydrateVisibleMedia(dialog).catch(()=>{});
}

function unlockAccountPage(){
  if(!document.body.classList.contains("account-page-locked"))return;
  document.documentElement.classList.remove("account-page-locked");
  document.body.classList.remove("account-page-locked");
  document.body.style.removeProperty("top");
  requestAnimationFrame(()=>window.scrollTo(0,accountPageScrollY));
}

function profileSummary(status,showSpace=false){
  const profile=status.profile||{};
  const avatarThumbUrl=profile.avatar_thumb_url||profile.avatar_url||"";
  const avatar=profile.avatar_url
    ?`<button type="button" class="profile-avatar-button" data-lightbox="${escapeHtml(profile.avatar_url)}" aria-label="查看头像大图"><img class="profile-avatar" src="${escapeHtml(avatarThumbUrl)}" data-avatar-fallback="${escapeHtml(profile.avatar_url)}"${profile.avatar_path?` data-avatar-path="${escapeHtml(profile.avatar_path)}"`:""} alt="头像" decoding="async"></button>`
    :`<span class="profile-avatar placeholder">${escapeHtml((profile.display_name||profile.username||"我").slice(0,1))}</span>`;
  const subtitle=showSpace?`${escapeHtml(profile.username||"")} · ${status.membership.role==="owner"?"创建者":"成员"}`:"账号已登录，还没有加入情侣空间。";
  const title=showSpace?(status.space?.name||"情侣空间"):(profile.display_name||profile.username||"我的账号");
  return `<div class="signed-user">${avatar}<div><strong>${escapeHtml(title)}</strong><p>${subtitle}</p></div></div>`;
}

function profileForm(status){
  return `<form id="profile-form" class="account-form profile-form"><h3>个人资料</h3><label>昵称<input name="displayName" value="${escapeHtml(status.profile?.display_name||"")}" required></label><div class="account-form-upload"><label>更换头像<input name="avatarFile" type="file" accept="image/jpeg,image/png,image/webp"></label><div class="image-previews" data-preview-for="avatarFile"></div></div><button class="btn outline" type="submit">保存昵称和头像</button></form>`;
}

function openIntimacyDetail(record){
  activeIntimacyId=record.id;
  const type=record.type||"heart";
  document.querySelector("#intimacy-detail-date").textContent=type==="period"&&record.endDate
    ?`${record.date} 至 ${record.endDate}`
    :record.date;
  const detailHeart=document.querySelector(".detail-heart");
  detailHeart.textContent=type==="heart"?"♥":"•";
  detailHeart.classList.toggle("is-heart",type==="heart");
  const detailNote=document.querySelector("#intimacy-detail-note");
  const noteText=record.note?.trim()||"";
  if(type==="period"){
    detailNote.innerHTML=`<strong class="period-detail-label">生理期</strong>${noteText?`<span class="period-detail-content">${escapeHtml(noteText)}</span>`:""}`;
  }else{
    detailNote.textContent=noteText||(type==="heart"?"这一天只留下了一颗小心心。":"这一天的小事已经记下。");
  }
  document.querySelector("#intimacy-remove").textContent=type==="heart"?"移除这颗心":"删除这条记录";
  document.querySelector("#intimacy-remove-title").textContent=type==="heart"?"移除这颗心？":"删除这条记录？";
  document.querySelector("#intimacy-remove-copy").textContent=type==="heart"?"日期和悄悄话都会从两个人的日历中删除，这个操作不能撤销。":"这条日历记录将被删除，这个操作不能撤销。";
  document.querySelector("#intimacy-remove-confirm").textContent=type==="heart"?"确认移除":"确认删除";
  document.querySelector("#intimacy-detail-dialog").showModal();
}
async function openLightbox(url,path=""){
  const requestToken=++lightboxImageRequestToken;
  lightboxGalleryAnimationToken++;
  lightboxTouchSwipeEnabled=false;
  activeMemoryGallery=[];
  syncLightboxGalleryControls();
  const image=document.querySelector("#lightbox-image");
  image.style.visibility="hidden";
  image.removeAttribute("src");
  document.querySelector("#lightbox-counter").textContent="";
  showLightboxDialog();
  try{
    const source=path?await persistentMediaUrl(path,url):url;
    if(requestToken===lightboxImageRequestToken)image.src=source;
  }catch{
    try{
      const source=path?await refreshPersistentMediaUrl(path):url;
      if(requestToken===lightboxImageRequestToken)image.src=source;
    }catch{
      if(requestToken===lightboxImageRequestToken)image.src=url;
    }
  }
}
async function openVideo(url,path=""){
  const player=document.querySelector("#video-player");
  const dialog=document.querySelector("#video-dialog");
  player.pause();player.removeAttribute("src");
  player.load();
  videoPageScroll={x:window.scrollX,y:window.scrollY};
  document.documentElement.classList.add("video-dialog-open");
  dialog.style.width="";
  dialog.style.height="";
  dialog.showModal();
  player.addEventListener("loadedmetadata",fitVideoDialog,{once:true});
  try{player.src=path?await persistentMediaUrl(path,url):url}
  catch{
    try{player.src=path?await refreshPersistentMediaUrl(path):url}
    catch{player.src=url}
  }
  player.load();
}
function fitVideoDialog(){
  const dialog=document.querySelector("#video-dialog");
  const player=document.querySelector("#video-player");
  if(!dialog?.open||!player.videoWidth||!player.videoHeight)return;
  const ratio=player.videoWidth/player.videoHeight;
  const viewport=window.visualViewport;
  const viewportWidth=viewport?.width||window.innerWidth;
  const viewportHeight=viewport?.height||window.innerHeight;
  const maxWidth=Math.max(1,Math.min(900,viewportWidth-28));
  const maxHeight=Math.max(1,viewportHeight-28);
  let width=maxWidth;
  let height=width/ratio;
  if(height>maxHeight){
    height=maxHeight;
    width=height*ratio;
  }
  dialog.style.width=`${Math.floor(width)}px`;
  dialog.style.height=`${Math.floor(height)}px`;
}
window.addEventListener("resize",fitVideoDialog);
window.visualViewport?.addEventListener("resize",fitVideoDialog);
function renderHomeAlbum(){
  const currentKey=photoKey(state.homePhoto||{});
  const photos=orderedHomePhotos([state.homePhoto,...(state.homePhotos||[])]);
  const years=[...new Set(photos.map(photo=>String(photo.date||photo.createdAt||"").slice(0,4)).filter(year=>/^\d{4}$/.test(year)))].sort((a,b)=>b.localeCompare(a));
  const yearSelect=document.querySelector("#album-year-filter");
  yearSelect.innerHTML=`<option value="all">全部</option>${years.map(year=>`<option value="${year}">${year}年</option>`).join("")}`;
  yearSelect.value=years.includes(albumYear)?albumYear:"all";
  albumYear=yearSelect.value;
  const filtered=photos.filter(photo=>albumYear==="all"||String(photo.date||photo.createdAt||"").startsWith(albumYear));
  const visible=filtered.slice(0,albumVisibleCount);
  const groups=new Map();
  visible.forEach(photo=>{
    const month=String(photo.date||photo.createdAt||"").slice(0,7)||"未填写日期";
    if(!groups.has(month))groups.set(month,[]);
    groups.get(month).push(photo);
  });
  const grid=document.querySelector("#home-album-grid");
  grid.innerHTML=[...groups.entries()].map(([month,items])=>`<section class="album-month-group"><h3>${/^\d{4}-\d{2}$/.test(month)?monthLabel(month):month}</h3><div class="album-month-grid">${items.map(photo=>{
    const current=photoKey(photo)===currentKey;
    const thumbPath=photo.thumbPath||photo.path||"";
    const thumbUrl=photo.thumbUrl||photo.url||"";
    const src=cachedSource(photo.localThumbUrl,thumbPath,thumbUrl,"");
    const view=photo.kind==="video"
      ?`<button class="album-image video" type="button" data-video="${escapeHtml(photo.url||"")}" data-video-path="${escapeHtml(photo.path||"")}" aria-label="播放视频">${src?`<img src="${escapeHtml(src)}"${cacheAttributes(thumbPath,thumbUrl)} alt="视频封面" loading="lazy" decoding="async">`:""}<i data-lucide="play"></i></button>`
      :`<button class="album-image" type="button" data-home-photo-view="${escapeHtml(photo.url||"")}" data-home-photo-path="${escapeHtml(photo.path||"")}" aria-label="查看大图"><img src="${escapeHtml(src)}"${cacheAttributes(thumbPath,thumbUrl)} alt="${escapeHtml(photo.title||"共同照片")}" loading="lazy" decoding="async"></button>`;
    const detailAttributes=photo.sourceMemoryId?"":` data-home-photo-detail="${escapeHtml(photoKey(photo))}" role="button" tabindex="0" aria-label="查看照片详情"`;
    return `<article class="album-photo ${current?"is-cover":""}">${view}<div class="album-photo-meta"${detailAttributes}><strong>${escapeHtml(photo.title||"共同照片")}</strong><small>${escapeHtml(photo.date||"")} · ${escapeHtml(photo.caption||"")}</small><div class="row-actions">${photo.sourceMemoryId?`<button class="text-button" data-open-memory="${photo.sourceMemoryId}">查看回忆</button>`:photo.kind==="video"?"<span></span>":`<button class="btn outline small-btn" data-home-set-cover="${escapeHtml(photoKey(photo))}" ${current?"disabled":""}>${current?"当前封面":"设为封面"}</button>`}<button class="icon-btn compact danger-icon" data-home-delete-photo="${escapeHtml(photoKey(photo))}" title="从相册删除"><i data-lucide="trash-2"></i></button></div></div></article>`;
  }).join("")}</div></section>`).join("")||'<div class="empty-inline">相册还没有照片或视频。</div>';
  hydrateVisibleMedia(grid).catch(()=>{});
  icons();
}
function openHomeAlbum(){
  albumVisibleCount=ALBUM_BATCH_SIZE;
  renderHomeAlbum();
  const dialog=document.querySelector("#home-album-dialog");
  const grid=document.querySelector("#home-album-grid");
  if(!dialog.open){
    dialog.showModal();
    grid.scrollTop=0;
  }
}
function openHomePhotoDetail(key){
  const photo=orderedHomePhotos([state.homePhoto,...(state.homePhotos||[])])
    .find(item=>photoKey(item)===key);
  if(!photo)return;
  activeHomePhotoKey=key;
  const thumbPath=photo.thumbPath||photo.path||"";
  const thumbUrl=photo.thumbUrl||photo.url||"";
  const source=cachedSource(photo.localThumbUrl,thumbPath,thumbUrl,"");
  const media=photo.kind==="video"
    ?`<button class="home-photo-detail-media video" type="button" data-video="${escapeHtml(photo.url||"")}" data-video-path="${escapeHtml(photo.path||"")}" aria-label="播放视频">${source?`<img src="${escapeHtml(source)}"${cacheAttributes(thumbPath,thumbUrl)} alt="视频封面">`:""}<i data-lucide="play"></i></button>`
    :`<button class="home-photo-detail-media" type="button" data-lightbox="${escapeHtml(photo.url||"")}" data-lightbox-path="${escapeHtml(photo.path||"")}" aria-label="查看照片大图"><img src="${escapeHtml(source)}"${cacheAttributes(thumbPath,thumbUrl)} alt="${escapeHtml(photo.title||"共同照片")}"></button>`;
  document.querySelector("#home-photo-detail-title").textContent=photo.title||"照片详情";
  document.querySelector("#home-photo-detail-content").innerHTML=`
    ${media}
    <div class="home-photo-detail-fields">
      <label><span>标题</span><input name="title" type="text" value="${escapeHtml(photo.title||"共同照片")}" maxlength="60" required></label>
      <label class="date-field"><span>拍摄日期</span><input name="date" type="date" value="${escapeHtml(photo.date||"")}" required></label>
      <label><span>地点或说明</span><input name="caption" type="text" value="${escapeHtml(photo.caption||"")}" maxlength="100" placeholder="例如：北京 · 未名湖畔"></label>
      <div><span>记录来源</span><p>${owner(photo.createdBy||"a")}</p></div>
    </div>`;
  const dialog=document.querySelector("#home-photo-detail-dialog");
  if(!dialog.open)dialog.showModal();
  dialog.querySelector(".close-dialog")?.focus({preventScroll:true});
  icons();
  hydrateVisibleMedia(dialog).catch(()=>{});
}
function openGoalDetails(goalId){
  const goal=state.goals.find(item=>item.id===goalId);
  if(!goal)return;
  document.querySelector("#goal-detail-title").textContent=goal.title;
  const records=goal.records.slice().sort((a,b)=>
    (b.date||"").localeCompare(a.date||"")||(b.createdAt||"").localeCompare(a.createdAt||"")
  );
  const summary=goal.owner==="shared"
    ?`<div class="goal-detail-duo"><div><strong>${escapeHtml(goalMemberStatus(goal))}</strong></div>${duoProgressTrack(goal,"detail")}</div>`
    :`<div class="goal-detail-duo goal-detail-single"><div><strong>${owner(goal.owner)}正向目标靠近</strong></div>${singleDetailProgressTrack(goal)}</div>`;
  document.querySelector("#goal-detail-content").innerHTML=summary+records.map(record=>{
    const gallery=(record.images||[]).length
      ?`<div class="progress-images">${record.images.map((image,index)=>{
        const thumbPath=image.thumbPath||image.path||"";
        const thumbUrl=image.thumbUrl||image.url||"";
        return `<button type="button" data-lightbox="${escapeHtml(image.url||"")}" data-lightbox-path="${escapeHtml(image.path||"")}" aria-label="查看进展照片 ${index+1}"><img src="${escapeHtml(cachedSource(image.localThumbUrl,thumbPath,thumbUrl))}"${cacheAttributes(thumbPath,thumbUrl)} alt="进展照片"></button>`;
      }).join("")}</div>`
      :"";
    const participantKey=progressParticipant(goal,record.participant);
    const participant=`<span class="progress-owner ${ownerCls(participantKey)}">${owner(participantKey)}</span>`;
    return `<article class="goal-progress-row"><time>${escapeHtml(record.date||"")}</time><div class="goal-progress-copy"><strong>${participant}完成 ${record.amount}${escapeHtml(goal.unit)}</strong>${record.note?`<p>${escapeHtml(record.note)}</p>`:""}${gallery}</div><div class="row-actions"><button class="icon-btn compact" data-edit-progress="${goal.id}:${record.id}" title="编辑进展"><i data-lucide="pencil"></i></button><button class="icon-btn compact danger-icon" data-delete-progress="${goal.id}:${record.id}" title="撤销进展"><i data-lucide="trash-2"></i></button></div></article>`;
  }).join("")||'<div class="empty-inline">这个目标还没有进展记录。</div>';
  document.querySelector("#goal-detail-add").dataset.goalId=goal.id;
  document.querySelector("#goal-detail-end").dataset.goalId=goal.id;
  const dialog=document.querySelector("#goal-detail-dialog");
  if(!dialog.open)dialog.showModal();
  icons();
  hydrateVisibleMedia(document.querySelector("#goal-detail-content")).catch(()=>{});
}
function openGrowthArchive(memoryId){
  const memory=state.memories.find(item=>item.id===memoryId&&item.kind==="growth_archive");
  const goal=memory&&growthArchiveGoal(memory);
  if(!memory||!goal)return toast("这段成长记录暂时无法打开");
  const records=[...(goal.records||[])].sort((a,b)=>
    String(a.createdAt||a.date||"").localeCompare(String(b.createdAt||b.date||""))
  );
  const completed=memory.archiveReason==="completed";
  const status=completed?"这个目标已经完成":"这个目标已经结束";
  document.querySelector("#growth-archive-title").textContent=memory.title;
  document.querySelector("#growth-archive-content").innerHTML=`
    <section class="growth-archive-overview ${completed?"is-completed":"is-ended"}">
      <div class="growth-archive-overview-head"><div><span>${escapeHtml(goalCategoryLabel(goal))} · ${owner(goal.owner)}</span><strong>${status}</strong></div><time>${escapeHtml(goal.start||"")} 至 ${escapeHtml(memory.date||goal.end||"")}</time></div>
      ${growthArchiveProgress(goal,memory.archiveReason)}
      <div class="growth-archive-counts"><span>${records.length} 条进展</span><span>${records.reduce((sum,record)=>sum+(record.images||[]).length,0)} 张图片</span></div>
    </section>
    <section class="growth-archive-timeline">
      ${records.map(record=>`<article class="growth-archive-record">
        <time>${escapeHtml(record.date||"")}</time>
        <div><strong>${owner(progressParticipant(goal,record.participant))} · +${record.amount}${escapeHtml(goal.unit)}</strong>${record.note?`<p>${escapeHtml(record.note)}</p>`:""}${progressImagesMarkup(record)}</div>
      </article>`).join("")||'<div class="empty-inline">这个目标没有单独记录进展。</div>'}
    </section>`;
  const dialog=document.querySelector("#growth-archive-dialog");
  if(!dialog.open)dialog.showModal();
  icons();
  hydrateVisibleMedia(document.querySelector("#growth-archive-content")).catch(()=>{});
}
function sanitizeNoteHtml(value=""){
  const template=document.createElement("template");
  template.innerHTML=value;
  const allowed=new Set(["DIV","P","BR","B","STRONG","I","EM","U","OL","UL","LI","FONT","SPAN"]);
  [...template.content.querySelectorAll("*")].forEach(element=>{
    if(!allowed.has(element.tagName)){
      element.replaceWith(...element.childNodes);
      return;
    }
    [...element.attributes].forEach(attribute=>{
      const name=attribute.name.toLowerCase();
      if(!["style","color","size","data-note-media-id","data-note-checkbox"].includes(name))element.removeAttribute(attribute.name);
      if(name==="style"){
        const safe=attribute.value.split(";").filter(rule=>/^\s*(text-align|color|font-size|font-weight)\s*:/i.test(rule)).join(";");
        safe?element.setAttribute("style",safe):element.removeAttribute("style");
      }
    });
    if(element.hasAttribute("data-note-media-id"))element.replaceChildren();
  });
  return template.innerHTML;
}
function saveNoteSelection(){
  if(noteComposing)return;
  const editor=document.querySelector("#note-editor");
  const selection=window.getSelection();
  if(!editor||!selection?.rangeCount)return;
  const range=selection.getRangeAt(0);
  if(editor.contains(range.commonAncestorContainer))noteSelectionRange=range.cloneRange();
}
function restoreNoteSelection(){
  const editor=document.querySelector("#note-editor");
  if(!editor)return;
  editor.focus({preventScroll:true});
  const selection=window.getSelection();
  if(noteSelectionRange&&editor.contains(noteSelectionRange.commonAncestorContainer)){
    selection.removeAllRanges();
    selection.addRange(noteSelectionRange);
    return;
  }
  const range=document.createRange();
  range.selectNodeContents(editor);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}
function applyNoteCommand(command,value=null){
  restoreNoteSelection();
  document.execCommand(command,false,value);
  saveNoteSelection();
  resizeNoteEditor();
}
function preparedNoteMediaHtml(item){
  const preview=item.kind==="image"
    ?`<button type="button" data-lightbox="${escapeHtml(item.inlineFullUrl||"")}"><img src="${escapeHtml(item.inlineThumbUrl||item.previewUrl||"")}" alt=""></button>`
    :item.kind==="video"
      ?`<button type="button" data-video="${escapeHtml(item.inlineFullUrl||"")}"><img src="${escapeHtml(item.inlineThumbUrl||item.previewUrl||"")}" alt=""><i data-lucide="play"></i></button>`
      :item.kind==="audio"
        ?`<audio controls preload="metadata" src="${escapeHtml(item.inlineFullUrl||"")}" aria-label="${escapeHtml(item.original?.name||"录音")}"></audio>`
      :`<i data-lucide="${item.kind==="audio"?"audio-lines":"paperclip"}"></i><span>${escapeHtml(item.original.name)}</span>`;
  return `<div class="note-inline-media" data-note-media-id="${item.clientId}" contenteditable="false">${preview}</div>`;
}
function insertPreparedNoteMedia(items,range){
  if(!items.length)return;
  const editor=document.querySelector("#note-editor");
  const template=document.createElement("template");
  template.innerHTML=items.map(preparedNoteMediaHtml).join("");
  const last=template.content.lastElementChild;
  if(range&&editor.contains(range.commonAncestorContainer)){
    range.collapse(false);
    range.insertNode(template.content);
  }else{
    editor.append(template.content);
  }
  noteSelectionRange=document.createRange();
  noteSelectionRange.setStartAfter(last);
  noteSelectionRange.collapse(true);
  const selection=window.getSelection();
  if(document.activeElement===editor&&selection){
    selection.removeAllRanges();
    selection.addRange(noteSelectionRange);
  }
  icons();
  resizeNoteEditor();
}
function showNoteMediaStatus(message=""){
  const status=document.querySelector("#note-media-status");
  status.textContent=message;
  status.hidden=!message;
}
function lockNotePage(){
  if(!matchMedia("(max-width: 680px)").matches||document.body.classList.contains("note-page-locked"))return;
  notePageScrollY=window.scrollY;
  notePageHeight=window.visualViewport?.height||window.innerHeight;
  notePageWidth=window.innerWidth;
  document.documentElement.classList.add("note-page-locked");
  document.body.classList.add("note-page-locked");
  if(/Android/i.test(navigator.userAgent)&&!window.AppNative?.isNative){
    document.documentElement.classList.add("note-root-scroll-lock");
  }else{
    document.body.style.top=`-${notePageScrollY}px`;
  }
}
function lockNoteViewportZoom(){
  if(!matchMedia("(max-width: 680px)").matches||/Android/i.test(navigator.userAgent))return;
  const viewport=document.querySelector('meta[name="viewport"]');
  if(!viewport)return;
  if(!noteViewportMetaContent)noteViewportMetaContent=viewport.content;
  const parts=viewport.content
    .split(",")
    .map(part=>part.trim())
    .filter(part=>part&&!/^maximum-scale=|^user-scalable=/i.test(part));
  viewport.content=[...parts,"maximum-scale=1","user-scalable=no"].join(", ");
}
function unlockNoteViewportZoom(){
  const viewport=document.querySelector('meta[name="viewport"]');
  if(!viewport||!noteViewportMetaContent)return;
  viewport.content=noteViewportMetaContent;
  noteViewportMetaContent="";
}
function unlockNotePage(){
  if(!document.body.classList.contains("note-page-locked"))return;
  document.documentElement.classList.remove("note-page-locked","note-root-scroll-lock");
  document.body.classList.remove("note-page-locked");
  document.body.style.removeProperty("top");
  const y=notePageScrollY;
  requestAnimationFrame(()=>{
    if(!document.querySelector("#note-dialog").open)window.scrollTo(0,y);
  });
}
function resetNoteViewport(){
  const style=document.documentElement.style;
  for(const key of ["keyboard-inset","keyboard-shift","visual-height","visual-width","visual-top","visual-left"]){
    style.removeProperty(`--note-${key}`);
  }
}
function noteEditorSnapshot(){
  const form=document.querySelector("#note-form");
  const editor=document.querySelector("#note-editor");
  if(!form||!editor)return "";
  const input=form.elements.attachments;
  const prepared=(preparedFiles.get(input)||[]).map(item=>({
    id:item.clientId||"",
    name:item.original?.name||item.file?.name||"",
    size:item.original?.size||item.file?.size||0,
    modified:item.original?.lastModified||item.file?.lastModified||0
  }));
  return JSON.stringify({
    title:form.elements.title.value,
    content:sanitizeNoteHtml(editor.innerHTML),
    tags:form.elements.tags.value,
    pinned:form.elements.pinned.value,
    attachments:activeNoteAttachments.map(item=>String(item.id||item.path||item.url||"")),
    prepared
  });
}
function hasUnsavedNoteChanges(){
  const dialog=document.querySelector("#note-dialog");
  return Boolean(dialog?.open&&noteInitialSnapshot&&noteEditorSnapshot()!==noteInitialSnapshot);
}
function closeNoteEditor({force=false}={}){
  const dialog=document.querySelector("#note-dialog");
  if(!dialog?.open)return true;
  const focused=document.activeElement;
  if(focused instanceof HTMLElement&&dialog.contains(focused))focused.blur();
  if(!force&&hasUnsavedNoteChanges()){
    const message=activeNoteId
      ?"这篇笔记有修改尚未保存，确定放弃修改吗？"
      :"这篇新笔记尚未保存，确定放弃吗？";
    if(matchMedia("(max-width: 680px)").matches||useTouchConfirmation()){
      const prompt=document.querySelector("#note-discard-dialog");
      if(!prompt.open){
        dialog.focus({preventScroll:true});
        prompt.querySelector("p").textContent=message;
        prompt.showModal();
      }
      return false;
    }
    if(!confirm(message))return false;
  }
  dialog.close();
  return true;
}
function discardNoteAfterKeyboard(){
  const prompt=document.querySelector("#note-discard-dialog");
  const dialog=document.querySelector("#note-dialog");
  if(!prompt.open||!dialog.open)return;
  const session=noteEditSession;
  const deadline=performance.now()+650;
  // A mobile browser can still be resizing the viewport when confirmation is tapped.
  function finish(){
    if(!prompt.open||!dialog.open||session!==noteEditSession)return;
    const height=window.visualViewport?.height||window.innerHeight;
    if(window.innerWidth===notePageWidth&&height<notePageHeight-90&&performance.now()<deadline){
      requestAnimationFrame(finish);
      return;
    }
    prompt.close();
    closeNoteEditor({force:true});
  }
  requestAnimationFrame(finish);
}
function openNoteEditor(note=null){
  noteEditSession+=1;
  showNoteMediaStatus();
  activeNoteId=note?.id||"";
  activeNoteAttachments=uniqueSavedMedia((note?.attachments||[]).map(item=>({...item})));
  noteSelectionRange=null;
  noteComposing=false;
  const dialog=document.querySelector("#note-dialog");
  const form=document.querySelector("#note-form");
  form.reset();
  form.classList.toggle("is-editing-note",Boolean(note));
  dialog.classList.remove("note-editor-active");
  document.querySelector("#note-editor-kicker").textContent=note?"编辑笔记":"新建笔记";
  document.querySelector("#note-editor-title").value=note?.title||"";
  form.elements.title.value=note?.title||"";
  form.elements.tags.value=(note?.tags||[]).join("，");
  form.elements.pinned.value=String(Boolean(note?.pinned));
  document.querySelector("#note-editor").innerHTML=note?.content||"";
  document.querySelector("#note-editor").style.height="";
  for(const checkbox of document.querySelectorAll("#note-editor [data-note-checkbox]")){
    checkbox.contentEditable="false";
    checkbox.textContent=checkbox.dataset.noteCheckbox==="true"?"☑":"☐";
  }
  for(const marker of document.querySelectorAll("#note-editor [data-note-media-id]")){
    const media=(note?.attachments||[]).find(item=>item.id===marker.dataset.noteMediaId);
    if(!media)continue;
    marker.className="note-inline-media";
    marker.contentEditable="false";
    const thumbPath=media.thumbPath||media.path||"";
    const thumbUrl=media.thumbUrl||media.url||"";
    const thumb=cachedSource(media.localThumbUrl,thumbPath,thumbUrl);
    marker.innerHTML=isVisualMedia(media)
      ?`<button type="button" data-lightbox="${escapeHtml(media.url||"")}" data-lightbox-path="${escapeHtml(media.path||"")}"><img src="${escapeHtml(thumb)}"${cacheAttributes(thumbPath,thumbUrl)} alt=""></button>`
      :media.kind==="video"
        ?`<button type="button" data-video="${escapeHtml(media.url||"")}" data-video-path="${escapeHtml(media.path||"")}"><img src="${escapeHtml(thumb)}"${cacheAttributes(thumbPath,thumbUrl)} alt=""><i data-lucide="play"></i></button>`
        :media.kind==="audio"
          ?`<audio controls preload="metadata" src="${escapeHtml(media.url||"")}"${cacheAttributes(media.path,media.url)} aria-label="${escapeHtml(media.name||"录音")}"></audio>`
          :`<i data-lucide="paperclip"></i><span>${escapeHtml(media.name||"附件")}</span>`;
  }
  document.querySelector("#note-delete").hidden=!note;
  const input=form.elements.attachments;
  input.value="";
  form.querySelector("#note-inline-image-input").value="";
  preparedFiles.delete(input);
  renderImagePreviews(input,[]);
  renderSavedMedia(document.querySelector("#note-existing-attachments"),activeNoteAttachments,"note");
  noteInitialSnapshot=noteEditorSnapshot();
  lockNoteViewportZoom();
  lockNotePage();
  const closeButton=dialog.querySelector(".dialog-head .close-dialog");
  dialog.setAttribute("tabindex","-1");
  closeButton?.setAttribute("autofocus","");
  if(!dialog.open)dialog.showModal();
  dialog.focus({preventScroll:true});
  closeButton?.removeAttribute("autofocus");
  syncNoteEditorLayout();
  syncNoteViewport();
  icons();
  resizeNoteEditor();
  const fields=dialog.querySelector(".note-editor-fields");
  const resetNoteScroll=()=>{
    dialog.scrollTop=0;
    form.scrollTop=0;
    if(fields)fields.scrollTop=0;
  };
  resetNoteScroll();
  requestAnimationFrame(resetNoteScroll);
  hydrateVisibleMedia(dialog).then(resizeNoteEditor).catch(()=>{});
}
function resizeNoteEditor(event){
  const editor=document.querySelector("#note-editor");
  if(!editor)return;
  if(matchMedia("(max-width: 680px)").matches){
    editor.style.removeProperty("height");
    return;
  }
  const fields=document.querySelector(".note-editor-fields");
  const style=getComputedStyle(editor);
  const minimum=parseFloat(style.minHeight)||0;
  const deleting=event instanceof InputEvent&&event.inputType?.startsWith("delete");
  const previousScroll=fields?.scrollTop||0;
  if(deleting)editor.style.height=`${minimum}px`;
  const range=document.createRange();
  range.selectNodeContents(editor);
  const contentRect=range.getBoundingClientRect();
  const editorRect=editor.getBoundingClientRect();
  const measuredHeight=Math.ceil(
    contentRect.bottom-editorRect.top
    +(parseFloat(style.paddingBottom)||0)
    +(parseFloat(style.borderBottomWidth)||0)
  );
  const requiredHeight=Math.max(editor.scrollHeight,measuredHeight,minimum);
  const currentHeight=parseFloat(editor.style.height)||editor.offsetHeight||minimum;
  if(deleting||requiredHeight>currentHeight)editor.style.height=`${requiredHeight}px`;
  if(deleting&&fields)fields.scrollTop=previousScroll;
}
function noteCaretRect(){
  const editor=document.querySelector("#note-editor");
  const selection=window.getSelection();
  if(!editor||!selection?.rangeCount)return null;
  const range=selection.getRangeAt(0);
  if(!editor.contains(range.commonAncestorContainer))return null;
  let rect=range.getBoundingClientRect();
  if(rect.height||rect.width)return rect;
  if(range.collapsed&&range.startContainer.nodeType===Node.TEXT_NODE&&range.startOffset>0){
    const probe=range.cloneRange();
    probe.setStart(range.startContainer,range.startOffset-1);
    rect=probe.getBoundingClientRect();
    if(rect.height||rect.width)return {
      top:rect.top,
      bottom:rect.bottom,
      left:rect.right,
      right:rect.right,
      width:0,
      height:rect.height
    };
  }
  return null;
}
function noteCaretBounds(){
  const fields=document.querySelector(".note-editor-fields");
  if(!fields)return null;
  const viewport=window.visualViewport;
  const viewportTop=viewport?.offsetTop||0;
  const viewportBottom=viewportTop+(viewport?.height||window.innerHeight);
  const fieldsRect=fields.getBoundingClientRect();
  const toolbar=document.querySelector(".note-toolbar");
  const toolbarRect=toolbar?.classList.contains("note-toolbar-floating")
    ?toolbar.getBoundingClientRect()
    :null;
  const top=Math.max(fieldsRect.top,viewportTop)+14;
  const bottom=Math.min(
    fieldsRect.bottom,
    viewportBottom,
    toolbarRect?.height?toolbarRect.top-10:viewportBottom
  );
  return bottom-top>70?{top,bottom}:null;
}
function keepNoteCaretVisible(force=false){
  if(!matchMedia("(max-width: 680px)").matches||noteComposing)return;
  const dialog=document.querySelector("#note-dialog");
  const editor=document.querySelector("#note-editor");
  const fields=document.querySelector(".note-editor-fields");
  if(!dialog?.open||document.activeElement!==editor||!fields)return;
  const caret=noteCaretRect();
  const bounds=noteCaretBounds();
  if(!caret||!bounds)return;
  const visibleHeight=bounds.bottom-bounds.top;
  if(!force&&caret.top>=bounds.top&&caret.bottom<=bounds.bottom)return;
  const target=bounds.top+visibleHeight*.48;
  fields.scrollTop+=caret.top+caret.height/2-target;
}
function scheduleNoteCaretVisibility(force=false){
  cancelAnimationFrame(noteCaretFrame);
  noteCaretFrame=requestAnimationFrame(()=>{
    noteCaretFrame=requestAnimationFrame(()=>keepNoteCaretVisible(force));
  });
}
function captureNoteCaretBeforeInput(){
  if(!matchMedia("(max-width: 680px)").matches)return;
  const editor=document.querySelector("#note-editor");
  const fields=document.querySelector(".note-editor-fields");
  const caret=noteCaretRect();
  if(document.activeElement!==editor||!fields||!caret)return;
  noteCaretBeforeInput={top:caret.top,bottom:caret.bottom,scrollTop:fields.scrollTop};
}
function stabilizeNoteCaretAfterInput(){
  if(noteComposing||!matchMedia("(max-width: 680px)").matches)return;
  const snapshot=noteCaretBeforeInput;
  noteCaretBeforeInput=null;
  cancelAnimationFrame(noteCaretFrame);
  clearTimeout(noteCaretSettleTimer);
  noteCaretFrame=requestAnimationFrame(()=>{
    noteCaretFrame=requestAnimationFrame(()=>{
      const editor=document.querySelector("#note-editor");
      const fields=document.querySelector(".note-editor-fields");
      const caret=noteCaretRect();
      const bounds=noteCaretBounds();
      if(document.activeElement!==editor||!fields||!caret||!bounds)return;
      const lineHeight=parseFloat(getComputedStyle(editor).lineHeight)||28;
      const moved=snapshot?caret.top-snapshot.top:0;
      const snapshotWasVisible=snapshot
        &&snapshot.top>=bounds.top-lineHeight
        &&snapshot.bottom<=bounds.bottom+lineHeight;
      if(snapshotWasVisible&&Math.abs(moved)>lineHeight*1.6){
        fields.scrollTop+=moved;
      }else if(caret.bottom>bounds.bottom){
        fields.scrollTop+=caret.bottom-bounds.bottom+Math.min(14,lineHeight*.5);
      }else if(caret.top<bounds.top){
        fields.scrollTop-=bounds.top-caret.top+Math.min(10,lineHeight*.35);
      }
      noteCaretSettleTimer=setTimeout(()=>keepNoteCaretVisible(false),90);
    });
  });
}
function restoreNoteToolbar(){
  const toolbar=document.querySelector(".note-toolbar");
  if(!toolbar||!noteToolbarHome)return;
  const {parent,nextSibling}=noteToolbarHome;
  if(parent&&toolbar.parentElement!==parent){
    parent.insertBefore(toolbar,nextSibling?.parentElement===parent?nextSibling:null);
  }
  toolbar.classList.remove("note-toolbar-floating");
  toolbar.removeAttribute("style");
  document.querySelector("#note-dialog")?.style.removeProperty("--note-toolbar-height");
}
function positionNoteToolbar(){
  if(!matchMedia("(max-width: 680px)").matches)return;
  const dialog=document.querySelector("#note-dialog");
  const editor=document.querySelector("#note-editor");
  const toolbar=document.querySelector(".note-toolbar");
  if(!dialog?.open||document.activeElement!==editor||!toolbar)return;
  if(!noteToolbarHome){
    noteToolbarHome={parent:toolbar.parentElement,nextSibling:toolbar.nextSibling};
  }
  if(toolbar.parentElement!==dialog)dialog.append(toolbar);
  toolbar.classList.add("note-toolbar-floating");
  dialog.style.setProperty("--note-toolbar-height",`${toolbar.offsetHeight||48}px`);
}
function syncNoteEditorLayout(){
  const form=document.querySelector("#note-form");
  const fields=document.querySelector(".note-editor-fields");
  const actions=form?.querySelector(".dialog-actions");
  if(!form||!fields||!actions)return;
  const mobile=matchMedia("(max-width: 680px)").matches;
  if(mobile&&actions.parentElement!==fields)fields.append(actions);
  else if(!mobile&&actions.parentElement!==form)form.append(actions);
  if(!mobile)unlockNotePage();
}
function syncNoteViewport(){
  const dialog=document.querySelector("#note-dialog");
  if(!dialog?.open)return;
  const viewport=window.visualViewport;
  const keyboardInset=viewport
    ?Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop)
    :0;
  document.documentElement.style.setProperty("--note-keyboard-inset",`${keyboardInset}px`);
  document.documentElement.style.setProperty("--note-keyboard-shift",`${-keyboardInset/2}px`);
  if(viewport){
    document.documentElement.style.setProperty("--note-visual-height",`${viewport.height}px`);
    document.documentElement.style.setProperty("--note-visual-width",`${viewport.width}px`);
    document.documentElement.style.setProperty("--note-visual-top",`${viewport.offsetTop}px`);
    document.documentElement.style.setProperty("--note-visual-left",`${viewport.offsetLeft}px`);
  }
  const editor=document.querySelector("#note-editor");
  const mobile=matchMedia("(max-width: 680px)").matches;
  const active=Boolean(mobile&&dialog?.open&&document.activeElement===editor);
  dialog?.classList.toggle("note-editor-active",active);
  if(active){
    positionNoteToolbar();
    requestAnimationFrame(positionNoteToolbar);
  }else{
    restoreNoteToolbar();
  }
}
function syncNoteAttachmentMarkers(){
  const editor=document.querySelector("#note-editor");
  if(!editor)return;
  const markers=new Set([...editor.querySelectorAll("[data-note-media-id]")].map(item=>item.dataset.noteMediaId));
  activeNoteAttachments=activeNoteAttachments.filter(item=>markers.has(String(item.id)));
  renderSavedMedia(document.querySelector("#note-existing-attachments"),activeNoteAttachments,"note");
}
function useTouchConfirmation(){
  return window.AppNative?.isNative||isTouchImageViewer()||/HarmonyOS|OpenHarmony/i.test(navigator.userAgent);
}
let deletePending=false;
function confirmRemoval(title,message,action="确定删除"){
  if(!useTouchConfirmation())return window.confirm(message);
  const dialog=document.querySelector("#delete-dialog");
  if(deletePending||dialog.open)return false;
  dialog.querySelector("h2").textContent=title;
  dialog.querySelector("p").textContent=message;
  const confirmButton=dialog.querySelector("#delete-confirm");
  confirmButton.textContent=action;
  dialog.returnValue="";
  const before=state;
  const space=cloudStatus.membership?.space_id;
  const user=cloudStatus.user?.id;
  dialog.showModal();
  deletePending=true;
  return new Promise(resolve=>{
    confirmButton.onclick=()=>dialog.close("confirmed");
    dialog.addEventListener("close",()=>{
      confirmButton.onclick=null;
      deletePending=false;
      resolve(dialog.returnValue==="confirmed"&&before===state&&space===cloudStatus.membership?.space_id&&user===cloudStatus.user?.id);
    },{once:true});
  });
}
async function deleteSharedNote(note,{closeEditor=false}={}){
  if(!note||!await confirmRemoval("删除笔记？",`确定删除笔记“${note.title}”吗？`))return false;
  queueCloudDelete("note",note.id,(note.attachments||[]).flatMap(media=>[media.path,media.thumbPath]));
  state.notes=state.notes.filter(item=>item.id!==note.id);
  if(closeEditor){
    closeNoteEditor({force:true});
    activeNoteId="";
  }
  save("笔记已删除");
  render();
  return true;
}
async function exportNoteImage(){
  const form=document.querySelector("#note-form");
  const title=form.elements.title.value.trim()||"共享笔记";
  const tags=form.elements.tags.value.trim();
  const source=document.querySelector("#note-editor");
  const clone=source.cloneNode(true);
  clone.removeAttribute("id");
  clone.removeAttribute("contenteditable");
  clone.style.cssText="box-sizing:border-box;width:600px;height:auto;min-height:0;border:0;padding:0;overflow:visible;background:#fff";
  const readAsDataUrl=blob=>new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const fetchImageData=async sources=>{
    let lastError;
    for(const url of sources.filter((item,index,list)=>item&&list.indexOf(item)===index)){
      try{
        const response=await fetch(url);
        if(!response.ok)throw new Error(`图片读取失败 (${response.status})`);
        const blob=await response.blob();
        if(!blob.type.startsWith("image/"))throw new Error("获取到的文件不是图片");
        return await readAsDataUrl(blob);
      }catch(error){lastError=error}
    }
    throw lastError||new Error("找不到正文图片");
  };
  for(const marker of [...clone.querySelectorAll(".note-inline-media")]){
    const image=marker.querySelector("img");
    if(!image){marker.remove();continue}
    const sourceImage=source.querySelector(`[data-note-media-id="${CSS.escape(marker.dataset.noteMediaId)}"] img`);
    const sourceButton=sourceImage?.closest("button");
    const media=activeNoteAttachments.find(item=>String(item.id)===marker.dataset.noteMediaId);
    const sources=[];
    if(media?.path){
      try{sources.push(await persistentMediaUrl(media.path,media.url||""))}catch{}
      try{sources.push(await refreshPersistentMediaUrl(media.path))}catch{}
    }
    sources.push(sourceButton?.dataset.lightbox,media?.url,sourceImage?.dataset.cacheUrl,sourceImage?.currentSrc,sourceImage?.src);
    const outputImage=document.createElement("img");
    try{
      outputImage.src=await fetchImageData(sources);
      await outputImage.decode();
    }catch(error){throw new Error(`正文图片无法加入长图：${error.message}`)}
    outputImage.alt="";
    outputImage.className="note-export-image";
    outputImage.style.cssText="display:block;width:min(360px,100%);height:auto;max-width:100%;margin:10px 0;object-fit:contain";
    marker.replaceWith(outputImage);
  }
  clone.querySelectorAll("[data-note-checkbox]").forEach(box=>{
    box.textContent=box.dataset.noteCheckbox==="true"?"☑":"☐";
    box.removeAttribute("contenteditable");
  });
  clone.querySelectorAll("ol,ul").forEach(list=>{
    [...list.children].filter(item=>item.tagName==="LI").forEach((item,index)=>{
      const marker=document.createElement("span");
      marker.textContent=list.tagName==="OL"?`${index+1}. `:"• ";
      marker.className="note-export-marker";
      item.prepend(marker);
    });
    list.style.listStyle="none";
  });

  const stage=document.createElement("div");
  stage.style.cssText="position:fixed;left:-20000px;top:0;width:600px;background:#fff;color:#292d2a;visibility:hidden;pointer-events:none";
  stage.append(clone);
  document.body.append(stage);
  try{
    const scale=1.5;
    const width=1080;
    const outer=42;
    const inner=54;
    const bodyX=outer+inner;
    const bodyY=230;
    const rootRect=clone.getBoundingClientRect();
    const bodyHeight=Math.ceil(rootRect.height*scale);
    const footerHeight=tags?78:28;
    const height=Math.max(720,bodyY+bodyHeight+footerHeight+outer);
    const canvas=document.createElement("canvas");
    canvas.width=width;
    canvas.height=height;
    const context=canvas.getContext("2d");
    if(!context)throw new Error("当前浏览器无法创建图片画布");
    context.fillStyle="#f3f5f2";
    context.fillRect(0,0,width,height);
    context.fillStyle="#fff";
    context.fillRect(outer,outer,width-outer*2,height-outer*2);
    context.fillStyle="#292d2a";
    context.font='700 44px "Microsoft YaHei","PingFang SC",sans-serif';
    context.textBaseline="alphabetic";
    context.fillText(title,bodyX,126,width-bodyX-inner-outer);
    context.fillStyle="#737b76";
    context.font='20px "Microsoft YaHei","PingFang SC",sans-serif';
    context.fillText("我们的共享笔记",bodyX,176);

    const walker=document.createTreeWalker(clone,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node=walker.currentNode;
      const parent=node.parentElement;
      if(!parent||parent.closest(".note-export-image"))continue;
      const value=node.nodeValue||"";
      if(!value.trim())continue;
      const style=getComputedStyle(parent);
      const fontSize=parseFloat(style.fontSize)||14;
      context.font=`${style.fontStyle} ${style.fontWeight} ${fontSize*scale}px ${style.fontFamily}`;
      context.fillStyle=style.color||"#292d2a";
      context.textBaseline="alphabetic";
      for(let index=0;index<value.length;index++){
        if(value[index]==="\n")continue;
        const range=document.createRange();
        range.setStart(node,index);
        range.setEnd(node,index+1);
        const rect=range.getBoundingClientRect();
        if(!rect.width&&!value[index].trim())continue;
        const x=bodyX+(rect.left-rootRect.left)*scale;
        const y=bodyY+(rect.top-rootRect.top+fontSize*.82)*scale;
        context.fillText(value[index],x,y);
        if(style.textDecorationLine.includes("underline")){
          context.fillRect(x,y+2,Math.max(1,rect.width*scale),1);
        }
      }
    }
    for(const image of clone.querySelectorAll(".note-export-image")){
      const rect=image.getBoundingClientRect();
      const x=bodyX+(rect.left-rootRect.left)*scale;
      const y=bodyY+(rect.top-rootRect.top)*scale;
      context.drawImage(image,x,y,rect.width*scale,rect.height*scale);
    }
    if(tags){
      context.fillStyle="#b58a42";
      context.font='20px "Microsoft YaHei","PingFang SC",sans-serif';
      context.fillText(tags,bodyX,height-outer-24,width-bodyX-inner-outer);
    }
    const blob=await canvasBlob(canvas,"image/png",1);
    await downloadBlob(blob,`${title.replace(/[\\/:*?"<>|]/g,"-")}.png`);
  }finally{stage.remove()}
}
async function toggleAudioRecording(){
  const button=document.querySelector("#note-record-audio");
  const dialog=document.querySelector("#note-dialog");
  const session=noteEditSession;
  if(noteAudioBusy)return;
  noteAudioBusy=true;
  button.disabled=true;
  showNoteMediaStatus();
  try{
    if(activeAudioRecorder){
      const recording=activeAudioRecorder;
      activeAudioRecorder=null;
      button.classList.remove("active");
      const file=await recording.finish();
      if(!dialog.open||session!==noteEditSession)return;
      const prepared=await prepareAttachment(file);
      if(!dialog.open||session!==noteEditSession)return;
      prepared.clientId=`attachment-${id()}`;
      prepared.inlineFullUrl=URL.createObjectURL(prepared.file);
      const input=document.querySelector("#note-form").elements.attachments;
      const items=[...(preparedFiles.get(input)||[]),prepared];
      preparedFiles.set(input,items);
      renderImagePreviews(input,items);
      insertPreparedNoteMedia([prepared],recording.range);
      return;
    }
    saveNoteSelection();
    const range=noteSelectionRange?.cloneRange();
    let recording;
    if(window.AppNative?.startNoteRecording){
      await window.AppNative.startNoteRecording();
      recording={
        finish:()=>window.AppNative.finishNoteRecording(),
        discard:()=>window.AppNative.discardNoteRecording()
      };
    }else{
      recording=await startBrowserNoteRecording();
    }
    if(!dialog.open||session!==noteEditSession){
      await recording.discard();
      return;
    }
    activeAudioRecorder={...recording,range};
    button.classList.add("active");
    showNoteMediaStatus("正在录音，再点一次结束");
  }finally{
    noteAudioBusy=false;
    button.disabled=false;
  }
}
async function startBrowserNoteRecording(){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error("当前浏览器不支持网页录音");
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  const stopTracks=()=>stream.getTracks().forEach(track=>track.stop());
  try{
    const player=document.createElement("audio");
    const options=["audio/mp4;codecs=mp4a.40.2","audio/mp4","audio/webm;codecs=opus","audio/ogg;codecs=opus","audio/webm"];
    const mimeType=options.find(type=>MediaRecorder.isTypeSupported?.(type)&&player.canPlayType(type));
    const recorder=new MediaRecorder(stream,mimeType?{mimeType}:undefined);
    const chunks=[];
    recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data)};
    const stopped=new Promise(resolve=>{
      recorder.onstop=()=>resolve(null);
      recorder.onerror=event=>resolve(event.error||new Error("录音失败，请重试"));
    });
    recorder.start();
    return {
      async finish(){
        try{
          if(recorder.state!=="inactive")recorder.stop();
          const error=await stopped;
          if(error)throw error;
          const type=(chunks.find(chunk=>chunk.type)?.type||recorder.mimeType||mimeType||"audio/webm").split(";")[0];
          const extension={"audio/mp4":"m4a","audio/ogg":"ogg","audio/wav":"wav","audio/mpeg":"mp3"}[type]||"webm";
          const file=new File(chunks,`录音-${Date.now()}.${extension}`,{type});
          if(!file.size)throw new Error("录音为空，请重试");
          return file;
        }finally{stopTracks()}
      },
      discard(){
        if(recorder.state!=="inactive")recorder.stop();
        stopTracks();
      }
    };
  }catch(error){
    stopTracks();
    throw error;
  }
}
function openLetter(letter){
  if(letter.openDate>today())return toast("还没有到这封信的公开日期");
  if(letter.receiver!=="shared"&&letter.receiver!==currentOwnerKey())return toast("这封信只对收件人公开");
  state.futureOpenEvents=state.futureOpenEvents||[];
  if(!state.futureOpenEvents.some(event=>event.letterId===letter.id)){
    state.futureOpenEvents.push({
      id:`letter-open:${letter.id}`,
      letterId:letter.id,
      author:letter.author,
      openedAt:timestamp()
    });
    save();
  }
  document.querySelector("#letter-title").textContent=letter.title;
  document.querySelector("#letter-meta").textContent=`${owner(letter.author)} 写于 ${dateTimeLabel(letter.createdAt)} · ${letter.openDate} 公开`;
  document.querySelector("#letter-text").textContent=letter.text;
  activeLetterId=letter.id;
  document.querySelector("#letter-dialog").showModal();
}

document.querySelector("#account-dialog").addEventListener("click",async e=>{
  const copy=e.target.closest("[data-copy-invite]");
  if(copy){
    await navigator.clipboard.writeText(copy.dataset.copyInvite);
    toast("邀请码已复制");
    return;
  }
  const action=e.target.closest("[data-account-action]");
  if(action?.dataset.accountAction==="download-app"){
    if(action.disabled)return;
    action.disabled=true;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),5000);
    try{
      const response=await fetch("./latest.json",{cache:"no-store",signal:controller.signal});
      if(!response.ok)throw new Error();
      const update=await response.json();
      const url=new URL(update.apkUrl);
      if(url.protocol!=="https:"||url.username||url.password)throw new Error();
      window.location.assign(url.href);
    }catch{
      toast("暂时无法获取 App 下载地址，请稍后再试");
    }finally{
      clearTimeout(timeout);
      action.disabled=false;
    }
    return;
  }
  if(!action)return;
  if(action.dataset.accountAction==="logout"){
    await window.CloudStore.signOut();
    cloudStatus=window.CloudStore.status();
    localStorage.removeItem(KEY);
    state=freshCloudState();
    document.querySelector("#account-dialog").close();
    syncAuthGate();
    render();
    syncSpaceStatus();
    toast("已退出登录");
  }
  if(action.dataset.accountAction==="refresh-space"){
    try{
      await window.CloudStore.refresh();
      cloudStatus=window.CloudStore.status();
      openAccountDialog();
      syncSpaceStatus();
      toast(cloudStatus.membership?"已恢复情侣空间和邀请码":"没有读取到已有空间，请运行数据库修复脚本");
    }catch(error){toast(authErrorMessage(error))}
  }
  if(action.dataset.accountAction==="sync"){await syncCloud(true);document.querySelector("#account-dialog").close()}
  if(action.dataset.accountAction==="export-backup"){
    action.disabled=true;
    try{await exportBackup()}catch(error){toast(`备份失败：${error.message}`)}
    finally{action.disabled=false}
  }
});

document.querySelector("#account-dialog").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.target;
  const submit=form.querySelector('[type="submit"]');
  if(!submit||submit.disabled)return;
  const data=formValues(form);
  const unlockSubmit=lockSubmitButton(submit);
  let profileChanged=false;
  try{
    if(e.target.id==="auth-form"){
      await window.CloudStore.signIn(data.username,data.password);
      toast("登录成功");
    }
    if(e.target.id==="profile-form"){
      const input=e.target.querySelector('[name="avatarFile"]');
      const prepared=preparedFiles.get(input)?.[0];
      const avatarFile=prepared?.file||data.avatarFile;
      const avatarThumbnailFile=avatarFile?.size
        ?await makeAvatarThumbnail(prepared?.original||avatarFile)
        :null;
      await window.CloudStore.updateProfile(data.displayName,avatarFile,avatarThumbnailFile);
      profileChanged=true;
      toast("昵称和头像已保存");
    }
    if(e.target.id==="create-space-form"){
      await window.CloudStore.createSpace(data.name,data.togetherSince);
      state=freshCloudState(data.togetherSince);
      syncMeta={...loadSyncMeta(),recordHashes:{},recordVersions:{},photoSchemaVersion:67,
        pendingDeletes:[],pendingMediaDeletes:[],dirty:false};
      save();
      await syncCloud(false);
      toast("情侣空间已创建，可以复制邀请码给对方");
    }
    if(e.target.id==="join-space-form"){
      await window.CloudStore.joinSpace(data.code);
      await pullCloud(false);
      toast("已加入情侣空间");
    }
    cloudStatus=window.CloudStore.status();
    if(profileChanged)render();
    openAccountDialog();syncSpaceStatus();
  }catch(error){toast(authErrorMessage(error))}
  finally{unlockSubmit()}
});

document.addEventListener("input",event=>{
  if(event.target.matches("textarea.content-auto-grow"))resizeContentTextarea(event.target);
});

document.querySelector("#login-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const submit=form.querySelector('[type="submit"]');
  const feedback=document.querySelector("#login-feedback");
  const data=formValues(form);
  submit.disabled=true;
  submit.textContent="正在登录";
  feedback.textContent="";
  try{
    await window.CloudStore.signIn(data.username,data.password);
    cloudStatus=window.CloudStore.status();
    syncAuthGate();
    if(cloudStatus.ready)await pullCloud(false);
    else render();
    form.reset();
    toast("登录成功");
  }catch(error){
    feedback.textContent=authErrorMessage(error);
  }finally{
    if(document.body.classList.contains("auth-locked")){
      submit.disabled=false;
      submit.textContent="登录";
    }
  }
});

document.addEventListener("change",async e=>{
  if(e.target.matches("[data-memory-year]")){memoryYear=e.target.value;memoryMonth="all";render();return}
  if(e.target.matches("[data-memory-month]")){memoryMonth=e.target.value;render();return}
  if(e.target.matches("[data-memory-place]")){memoryPlace=e.target.value;render();return}
  if(e.target.matches("[data-memory-type]")){memoryType=e.target.value;render();return}
  if(e.target.id==="album-year-filter"){albumYear=e.target.value;albumVisibleCount=ALBUM_BATCH_SIZE;renderHomeAlbum();return}
  if(e.target.matches("[data-note-size]")){applyNoteCommand("fontSize",e.target.value);return}
  if(e.target.matches('#record-form [name="category"]')){syncCustomCategoryField();return}
  if(e.target.matches('#record-form[data-type="task"] [name="type"]')){syncTaskDateField();return}
  if(e.target.matches('#record-form[data-type="intimacy"] [name="type"]')){syncIntimacyEndDate();syncIntimacyForm();return}
  if(e.target.matches('#record-form[data-type="intimacy"] [name="date"]')){syncIntimacyEndDate();return}
  if(e.target.matches('#record-form[data-type="intimacy"] [name="endDate"]')){e.target.dataset.autoPeriodEnd="false";return}
  if(e.target.matches('#record-form[data-type="progress"] [name="goalId"]')){syncProgressParticipantField();return}
  const input=e.target.closest('input[type="file"]');
  if(!input)return;
  if(!input.files?.length)return;
  if(input.id==="backup-file"){
    const file=input.files?.[0];
    if(!confirm("导入会把备份内容写入当前情侣空间。确定继续吗？")){input.value="";return}
    input.disabled=true;
    try{
      await importBackup(file);
      document.querySelector("#account-dialog").close();
    }catch(error){toast(`导入失败：${error.message}`)}
    finally{input.disabled=false;input.value=""}
    return;
  }
  if(!input.accept)return;
  const submit=input.closest("form")?.querySelector('[type="submit"]');
  const unlockSubmit=lockSubmitButton(submit);
  const noteForm=input.form?.id==="note-form"?input.form:null;
  const inlineNoteImage=input.id==="note-inline-image-input";
  const storageInput=inlineNoteImage?noteForm?.elements.attachments:input;
  if(!storageInput)return;
  const noteSession=noteEditSession;
  const insertionRange=inlineNoteImage?noteSelectionRange?.cloneRange():null;
  if(noteForm)showNoteMediaStatus();
  const replacingSingle=["photoFile","coverFile"].includes(storageInput?.name);
  const previousItems=storageInput?[...(preparedFiles.get(storageInput)||[])]:[];
  const items=replacingSingle?[]:[...previousItems];
  let selectedFiles=[...(input.files||[])];
  if(replacingSingle)selectedFiles=selectedFiles.slice(0,1);
  try{
    const added=[];
    const knownFiles=new Set(items.map(item=>`${item.original.name}:${item.original.size}:${item.original.lastModified}`));
    for(const file of selectedFiles){
      const inferredType={"jpg":"image/jpeg","jpeg":"image/jpeg","png":"image/png","webp":"image/webp","gif":"image/gif","heic":"image/heic","heif":"image/heif","avif":"image/avif"}[file.name.split(".").pop()?.toLowerCase()];
      const mediaFile=inlineNoteImage&&!file.type.startsWith("image/")&&inferredType
        ?new File([file],file.name,{type:inferredType,lastModified:file.lastModified})
        :file;
      const fileKey=`${mediaFile.name}:${mediaFile.size}:${mediaFile.lastModified}`;
      if(knownFiles.has(fileKey))continue;
      knownFiles.add(fileKey);
      const prepared=await prepareAttachment(mediaFile);
      if(!prepared?.file?.size)continue;
      if(noteForm&&(noteSession!==noteEditSession||!noteForm.closest("dialog")?.open))return;
      prepared.clientId=prepared.clientId||`attachment-${id()}`;
      prepared.inlineThumbUrl=prepared.thumbnailFile?URL.createObjectURL(prepared.thumbnailFile):"";
      prepared.inlineFullUrl=URL.createObjectURL(prepared.file);
      items.push(prepared);
      added.push(prepared);
    }
    if(replacingSingle){
      for(const item of previousItems){
        for(const url of [item.previewUrl,item.inlineThumbUrl,item.inlineFullUrl])if(url)URL.revokeObjectURL(url);
      }
    }
    preparedFiles.set(storageInput,items);
    renderImagePreviews(storageInput,items);
    if(noteForm){
      insertPreparedNoteMedia(added,insertionRange);
    }
    if(inlineNoteImage)input.value="";
  }catch(error){
    if(noteForm&&(noteSession!==noteEditSession||!noteForm.closest("dialog")?.open))return;
    const retainedItems=replacingSingle?previousItems:items;
    if(storageInput)preparedFiles.set(storageInput,retainedItems);
    input.value="";
    if(storageInput&&(!replacingSingle||retainedItems.length))renderImagePreviews(storageInput,retainedItems);
    if(noteForm)showNoteMediaStatus(error.message);
    else toast(error.message);
  }finally{
    unlockSubmit();
  }
});
document.addEventListener("input",e=>{
  if(!e.target.matches("[data-note-search]"))return;
  noteSearch=e.target.value;
  const query=noteSearch.trim().toLowerCase();
  document.querySelectorAll(".shared-note").forEach(card=>{
    card.hidden=Boolean(query&&!card.textContent.toLowerCase().includes(query));
  });
});

document.addEventListener("error",e=>{
  const image=e.target.closest?.("img[data-image-fallback]");
  if(!image)return;
  if(image.dataset.fallbackTried!=="true"&&image.dataset.imageFallback&&image.src!==image.dataset.imageFallback){
    image.dataset.fallbackTried="true";
    image.src=image.dataset.imageFallback;
    return;
  }
  if(image.dataset.imageDefault&&image.dataset.defaultTried!=="true"){
    image.dataset.defaultTried="true";
    image.src=image.dataset.imageDefault;
  }
},true);

document.addEventListener("click",async e=>{
  const removePrepared=e.target.closest("[data-remove-prepared]");
  if(removePrepared){
    e.preventDefault();
    const host=removePrepared.closest(".image-previews");
    const input=host?.closest(".field, .account-form-upload, .note-attachment-field, label")
      ?.querySelector('input[type="file"]');
    if(!host||!input)return;
    const items=[...(preparedFiles.get(input)||[])];
    const [removed]=items.splice(Number(removePrepared.dataset.removePrepared),1);
    if(removed){
      for(const url of [removed.previewUrl,removed.inlineThumbUrl,removed.inlineFullUrl])if(url)URL.revokeObjectURL(url);
      const noteForm=input.closest("#note-form");
      if(noteForm&&removed.clientId){
        document.querySelector(`#note-editor [data-note-media-id="${CSS.escape(removed.clientId)}"]`)?.remove();
      }
      preparedFiles.set(input,items);
      const remainingFiles=new DataTransfer();
      for(const item of items)remainingFiles.items.add(item.original);
      input.files=remainingFiles.files;
      renderImagePreviews(input,items);
    }
    return;
  }
  const removeSaved=e.target.closest("[data-remove-saved-media]");
  if(removeSaved){
    e.preventDefault();
    const [kind,mediaId]=removeSaved.dataset.removeSavedMedia.split(":");
    if(kind==="note"){
      const media=activeNoteAttachments.find(item=>String(item.id)===mediaId);
      activeNoteAttachments=activeNoteAttachments.filter(item=>String(item.id)!==mediaId);
      if(media)document.querySelector(`#note-editor [data-note-media-id="${CSS.escape(mediaId)}"]`)?.remove();
      renderSavedMedia(document.querySelector("#note-existing-attachments"),activeNoteAttachments,"note");
    }else{
      if(document.querySelector('#record-form[data-type="memory"]')){
        activeMemoryMedia=activeMemoryMedia.filter(item=>String(item.id)!==mediaId);
        renderSavedMedia(document.querySelector("#form-fields .saved-media-list"),activeMemoryMedia,"memory");
      }else{
        activeFormMedia=activeFormMedia.filter(item=>String(item.id)!==mediaId);
        renderSavedMedia(document.querySelector("#form-fields .saved-media-list"),activeFormMedia,"record");
      }
    }
    return;
  }
  const homeTarget=e.target.closest("[data-home-target]");
  if(homeTarget){
    const target=homeTarget.dataset.homeTarget;
    if(target==="plans-week"){route="plans";planView="week";planWeekStart=startOfWeek(new Date())}
    if(target==="plans-month"){route="plans";planView="month";planMonth=today().slice(0,7)}
    if(target==="wishes")route="wishes";
    if(target==="memories")route="memories";
    if(target==="growth")route="growth";
    if(target==="health"){route="health";healthMonth=shiftMonth(today().slice(0,7),-1)}
    if(target==="health-current"){route="health";healthMonth=today().slice(0,7)}
    if(target==="finance-previous"){route="finance";financeAnnual=false;financeMonth=shiftMonth(today().slice(0,7),-1)}
    if(target==="finance-current"){route="finance";financeAnnual=false;financeMonth=today().slice(0,7)}
    render();scrollTo({top:0,behavior:"smooth"});return
  }
  const r=e.target.closest("[data-route]");if(r){route=r.dataset.route;render();scrollTo({top:0,behavior:"smooth"});return}
  if(e.target.closest("[data-home-album]")){openHomeAlbum();return}
  if(e.target.closest('[data-action="quick"]')){document.querySelector("#quick-dialog").showModal();return}
  if(e.target.closest(".close-dialog")){
    const dialog=e.target.closest("dialog");
    if(dialog?.id==="video-dialog"){
      const player=document.querySelector("#video-player");
      player.pause();player.removeAttribute("src");player.load();
      dialog.style.width="";dialog.style.height="";
    }
    if(dialog?.id==="note-dialog"){closeNoteEditor();return}
    dialog.close();return
  }
  const messageViewButton=e.target.closest("[data-message-view]");if(messageViewButton){messageView=messageViewButton.dataset.messageView;render();return}
  if(e.target.closest("[data-quote-settings]")){openForm("quote",{quoteMode:state.quoteMode,customQuote:state.customQuote});return}
  const f=e.target.closest("[data-form]");if(f){
    e.target.closest("dialog")?.close();
    if(f.dataset.form==="note"){openNoteEditor();return}
    let preset={};
    if(f.dataset.form==="sleep"){
      preset=f.dataset.sleepMode==="edit"
        ?{...blankSleepReport(healthMonth),...(sleepReportFor(healthMonth,healthOwner)||{})}
        :blankSleepReport(healthMonth);
    }
    if(f.dataset.form==="intimacy")preset={date:today()};
    if(f.dataset.form==="homePhoto")preset={};
    if(f.dataset.form==="budget"){
      const month=f.dataset.budgetMonth||financeMonth;
      preset={month,amount:state.financeBudgets?.[month]||""};
    }
    openForm(f.dataset.form,preset);
    return
  }
  const editNote=e.target.closest("[data-edit-note]");if(editNote){const item=state.notes.find(note=>note.id===editNote.dataset.editNote);if(item)openNoteEditor(item);return}
  const deleteNote=e.target.closest("[data-delete-note]");if(deleteNote){const item=state.notes.find(note=>note.id===deleteNote.dataset.deleteNote);if(item)deleteSharedNote(item);return}
  const openNote=e.target.closest("[data-open-note]");if(openNote){const item=state.notes.find(note=>note.id===openNote.dataset.openNote);if(item)openNoteEditor(item);return}
  const growthArchive=e.target.closest("[data-open-growth-archive]");if(growthArchive){openGrowthArchive(growthArchive.dataset.openGrowthArchive);return}
  const unarchiveGoal=e.target.closest("[data-unarchive-goal]");if(unarchiveGoal){
    const memory=state.memories.find(item=>item.id===unarchiveGoal.dataset.unarchiveGoal&&item.kind==="growth_archive");
    const goal=memory&&growthArchiveGoal(memory);
    if(!memory||!goal)return;
    if(!confirm(`确定取消“${goal.title}”的归档并退回共同成长吗？`))return;
    queueCloudDelete("memory",memory.id);
    state.memories=state.memories.filter(item=>item.id!==memory.id);
    delete goal.archivedAt;
    delete goal.archivedDate;
    delete goal.archiveReason;
    delete goal.autoArchiveDismissed;
    save("目标已退回共同成长");
    render();return
  }
  const editMemory=e.target.closest("[data-edit-memory]");if(editMemory){const item=state.memories.find(memory=>memory.id===editMemory.dataset.editMemory);if(item)openForm("memory",{...item,contextId:item.id,pinned:String(Boolean(item.pinned))});return}
  const deleteMemory=e.target.closest("[data-delete-memory]");if(deleteMemory){
    const item=state.memories.find(memory=>memory.id===deleteMemory.dataset.deleteMemory);if(!item)return;
    if(!await confirmRemoval("删除回忆？",`确定删除回忆“${item.title}”吗？相册中的关联媒体也会删除。`))return;
    const mediaPaths=(item.media||[]).flatMap(media=>[media.path,media.thumbPath]);
    queueCloudDelete("memory",item.id,mediaPaths);
    for(const media of item.media||[])if(media.offlineId)deletePendingMedia(media.offlineId).catch(()=>{});
    const removedAlbumPhotos=uniqueHomePhotos([state.homePhoto,...(state.homePhotos||[])])
      .filter(photo=>photo.sourceMemoryId===item.id);
    for(const photo of removedAlbumPhotos){
      queueCloudDelete("home_photo",String(photo.id||photo.path||photo.url));
    }
    state.memories=state.memories.filter(memory=>memory.id!==item.id);
    state.homePhotos=(state.homePhotos||[]).filter(photo=>photo.sourceMemoryId!==item.id);
    if(state.homePhoto?.sourceMemoryId===item.id){
      state.homePhoto=(state.homePhotos||[]).find(photo=>photo.kind!=="video")||clone(demo.homePhoto);
    }
    save("回忆已删除");render();return
  }
  const placeFilter=e.target.closest("[data-memory-place-filter]");if(placeFilter){memoryPlace=placeFilter.dataset.memoryPlaceFilter;render();return}
  const memoryDetail=e.target.closest("[data-memory-detail]");
  if(memoryDetail&&!e.target.closest("button,a,input,select,textarea")){openMemoryDetail(memoryDetail.dataset.memoryDetail);return}
  const albumMemory=e.target.closest("[data-open-memory]");if(albumMemory){
    const albumDialog=document.querySelector("#home-album-dialog");
    const albumGrid=document.querySelector("#home-album-grid");
    const albumScrollTop=albumGrid?.scrollTop||0;
    openMemoryDetail(albumMemory.dataset.openMemory);
    requestAnimationFrame(()=>{
      if(albumDialog?.open&&albumGrid)albumGrid.scrollTop=albumScrollTop;
    });
    return
  }
  const t=e.target.closest("[data-task]");if(t){const item=state.tasks.find(x=>x.id===t.dataset.task);if(!item)return;item.done=!item.done;item.completedAt=item.done?timestamp():null;save(item.done?"完成了一件事":"计划已恢复");render();return}
  const editTask=e.target.closest("[data-edit-task]");if(editTask){const item=state.tasks.find(x=>x.id===editTask.dataset.editTask);if(item)openForm("task",{...item,contextId:item.id});return}
  const formDelete=e.target.closest("#form-delete");if(formDelete){
    const item=state.tasks.find(x=>x.id===formDelete.dataset.taskId);if(!item)return;
    if(!await confirmRemoval("删除计划？",`确定删除计划“${item.title}”吗？`))return;
    removePlannedTask(item);
    document.querySelector("#form-dialog").close();
    save("计划已删除");render();
    return
  }
  const deleteTask=e.target.closest("[data-delete-task]");if(deleteTask){
    const item=state.tasks.find(x=>x.id===deleteTask.dataset.deleteTask);if(!item)return;
    if(!await confirmRemoval("删除计划？",`确定删除计划“${item.title}”吗？`))return;
    removePlannedTask(item);save("计划已删除");render();return
  }
  const pv=e.target.closest("[data-plan-view]");if(pv){planView=pv.dataset.planView;render();return}
  const monthJump=e.target.closest("[data-plan-month-jump]");if(monthJump){planMonth=monthJump.dataset.planMonthJump;planView="month";render();scrollTo({top:0,behavior:"smooth"});return}
  const pf=e.target.closest("[data-plan-filter]");if(pf){planFilter=pf.dataset.planFilter;render();return}
  const planShift=e.target.closest("[data-plan-shift]");if(planShift){
    const amount=Number(planShift.dataset.planShift);
    const unit=planShift.dataset.planUnit;
    if(unit==="week")planWeekStart=addDays(planWeekStart,amount*7);
    if(unit==="month")planMonth=shiftMonth(planMonth,amount);
    if(unit==="year")planYear+=amount;
    render();return
  }
  const planCurrent=e.target.closest("[data-plan-current]");if(planCurrent){
    if(planCurrent.dataset.planCurrent==="week")planWeekStart=startOfWeek(new Date());
    if(planCurrent.dataset.planCurrent==="month")planMonth=today().slice(0,7);
    if(planCurrent.dataset.planCurrent==="year")planYear=new Date().getFullYear();
    render();return
  }
  const ganttShift=e.target.closest("[data-gantt-shift]");if(ganttShift){ganttYear+=Number(ganttShift.dataset.ganttShift);render();return}
  const healthShift=e.target.closest("[data-health-month]");if(healthShift){healthMonth=shiftMonth(healthMonth,Number(healthShift.dataset.healthMonth));render();return}
  const healthOwnerButton=e.target.closest("[data-health-owner]");if(healthOwnerButton){healthOwner=healthOwnerButton.dataset.healthOwner;render();return}
  if(e.target.closest("[data-health-today]")){healthMonth=today().slice(0,7);render();return}
  const w=e.target.closest("[data-wish]");if(w){state.selectedWish=w.dataset.wish;storeLocalState(false);render();scrollTo({top:0,behavior:"smooth"});return}
  const editWish=e.target.closest("[data-edit-wish]");if(editWish){const item=state.wishes.find(x=>x.id===editWish.dataset.editWish);if(item)openForm("wish",{...item,contextId:item.id});return}
  const deleteWish=e.target.closest("[data-delete-wish]");if(deleteWish){
    const item=state.wishes.find(x=>x.id===deleteWish.dataset.deleteWish);if(!item)return;
    if(!await confirmRemoval("删除愿望？",`确定删除愿望“${item.title}”吗？`))return;
    queueCloudDelete("wish",item.id,[item.coverPath,item.thumbPath]);
    if(item.coverOfflineId)deletePendingMedia(item.coverOfflineId).catch(()=>{});
    state.wishes=state.wishes.filter(x=>x.id!==item.id);
    if(state.selectedWish===item.id)state.selectedWish=state.wishes[0]?.id||null;
    save("愿望已删除");render();
    return
  }
  const wishFilterButton=e.target.closest("[data-wish-filter]");if(wishFilterButton){wishFilter=wishFilterButton.dataset.wishFilter;render();return}
  const goalFilterButton=e.target.closest("[data-goal-filter]");if(goalFilterButton){goalFilter=goalFilterButton.dataset.goalFilter;render();return}
  const messageFilterButton=e.target.closest("[data-message-filter]");if(messageFilterButton){messageFilter=messageFilterButton.dataset.messageFilter;render();return}
  const toggleWish=e.target.closest("[data-toggle-wish]");if(toggleWish){
    const item=state.wishes.find(x=>x.id===toggleWish.dataset.toggleWish);if(!item)return;
    if(item.status==="已完成"){
      item.status=item.previousStatus||"刚刚许下";item.group=item.previousGroup||"ready";item.completedAt=null;
      save("已经取消实现愿望");
    }else{
      item.previousStatus=item.status;item.previousGroup=item.group;item.status="已完成";item.group="done";item.completedAt=timestamp();
      save("愿望已实现，已经进入回忆时间轴");
    }
    render();return
  }
  const plan=e.target.closest("[data-plan-wish]");if(plan){
    const item=state.wishes.find(x=>x.id===plan.dataset.planWish);if(!item)return;
    const plannedAt=timestamp();
    const taskId=id();
    item.previousStatus=item.status;
    item.previousGroup=item.group;
    item.status="已列入计划";
    item.plannedAt=plannedAt;
    item.plannedTaskId=taskId;
    state.tasks.unshift({id:taskId,title:item.title,date:item.date,owner:item.owner,type:"日计划",priority:"中",visibility:"shared",done:false,createdAt:plannedAt,completedAt:null,sourceWishId:item.id});
    save("愿望已经加入计划");render();return
  }
  const unplan=e.target.closest("[data-unplan-wish]");if(unplan){
    const item=state.wishes.find(x=>x.id===unplan.dataset.unplanWish);if(!item)return;
    const tasks=state.tasks.filter(task=>task.id===item.plannedTaskId||task.sourceWishId===item.id);
    for(const task of tasks)removePlannedTask(task);
    clearWishPlan(item);
    save("已从计划中移除，相关动态也已删除");render();return
  }
  const p=e.target.closest("[data-progress]");if(p){openForm("progress",{goalId:p.dataset.progress});return}
  const goalDetails=e.target.closest("[data-goal-details]");if(goalDetails){openGoalDetails(goalDetails.dataset.goalDetails);return}
  const goalDetailAdd=e.target.closest("#goal-detail-add");if(goalDetailAdd){
    document.querySelector("#goal-detail-dialog").close();
    openForm("progress",{goalId:goalDetailAdd.dataset.goalId});return
  }
  const endGoal=e.target.closest("[data-end-goal], #goal-detail-end");if(endGoal){
    const goalId=endGoal.dataset.endGoal||endGoal.dataset.goalId;
    const item=state.goals.find(goal=>goal.id===goalId);if(!item)return;
    if(!confirm(`确定将目标“${item.title}”标记结束并归档到生活回忆吗？`))return;
    archiveGoal(item,"ended",today());
    document.querySelector("#goal-detail-dialog")?.close();
    save("目标已结束，完整过程已经归档到生活回忆");
    render();return
  }
  const editGoal=e.target.closest("[data-edit-goal]");if(editGoal){const item=state.goals.find(x=>x.id===editGoal.dataset.editGoal);if(item)openForm("goal",{...item,contextId:item.id});return}
  const deleteGoal=e.target.closest("[data-delete-goal]");if(deleteGoal){
    const item=state.goals.find(x=>x.id===deleteGoal.dataset.deleteGoal);if(!item)return;
    if(!await confirmRemoval("删除目标？",`确定删除目标“${item.title}”及其全部进展吗？`))return;
    queueCloudDelete("goal",item.id,(item.records||[]).flatMap(record=>(record.images||[]).flatMap(image=>[image.path,image.thumbPath])));
    for(const image of (item.records||[]).flatMap(record=>record.images||[])){
      if(image.offlineId)deletePendingMedia(image.offlineId).catch(()=>{});
    }
    state.goals=state.goals.filter(x=>x.id!==item.id);save("目标及其进展已删除");render();return
  }
  const editProgress=e.target.closest("[data-edit-progress]");if(editProgress){
    const [goalId,recordId]=editProgress.dataset.editProgress.split(":");
    const goal=state.goals.find(item=>item.id===goalId);const record=goal?.records.find(item=>item.id===recordId);
    if(goal&&record)openForm("progress",{goalId,contextId:record.id,...record});return
  }
  const deleteProgress=e.target.closest("[data-delete-progress]");if(deleteProgress){
    const [goalId,recordId]=deleteProgress.dataset.deleteProgress.split(":");
    const goal=state.goals.find(item=>item.id===goalId);const record=goal?.records.find(item=>item.id===recordId);
    if(!goal||!record)return;
    if(!await confirmRemoval("撤销进展？",`确定撤销“${goal.title}”的这条进展（+${record.amount}${goal.unit}）吗？`,"确定撤销"))return;
    queueCloudDelete("",null,(record.images||[]).flatMap(image=>[image.path,image.thumbPath]));
    for(const image of record.images||[])if(image.offlineId)deletePendingMedia(image.offlineId).catch(()=>{});
    goal.records=goal.records.filter(item=>item.id!==record.id);
    applyGoalProgress(goal,progressParticipant(goal,record.participant),-Number(record.amount));
    save("这条进展已撤销");render();return
  }
  const like=e.target.closest("[data-like]");if(like){
    const message=state.messages.find(x=>x.id===like.dataset.like);
    if(!message)return;
    message.likes=(message.likes||0)+1;
    await persistNow();
    render();
    return
  }
  const reply=e.target.closest("[data-reply]");if(reply){openForm("reply",{messageId:reply.dataset.reply});return}
  const editMessage=e.target.closest("[data-edit-message]");if(editMessage){const item=state.messages.find(x=>x.id===editMessage.dataset.editMessage);if(item)openForm("message",{...item,contextId:item.id});return}
  const deleteMessage=e.target.closest("[data-delete-message]");if(deleteMessage){
    const item=state.messages.find(x=>x.id===deleteMessage.dataset.deleteMessage);if(!item)return;
    if(!await confirmRemoval("删除留言？","确定删除这条留言及其回应和图片吗？"))return;
    queueCloudDelete("message",item.id,(item.images||[]).flatMap(image=>[image.path,image.thumbPath]));
    for(const image of item.images||[])if(image.offlineId)deletePendingMedia(image.offlineId).catch(()=>{});
    state.messages=state.messages.filter(x=>x.id!==item.id);save("留言已删除");render();return
  }
  const editReply=e.target.closest("[data-edit-reply]");if(editReply){
    const [messageId,replyId]=editReply.dataset.editReply.split(":");
    const message=state.messages.find(item=>item.id===messageId);const reply=message?.replies?.find(item=>item.id===replyId);
    if(message&&reply)openForm("reply",{...reply,contextId:reply.id,messageId});return
  }
  const deleteReply=e.target.closest("[data-delete-reply]");if(deleteReply){
    const [messageId,replyId]=deleteReply.dataset.deleteReply.split(":");
    const message=state.messages.find(item=>item.id===messageId);if(!message)return;
    if(!await confirmRemoval("删除回应？","确定删除这条回应吗？"))return;
    message.replies=(message.replies||[]).filter(item=>item.id!==replyId);await persistNow("回应已删除");render();return
  }
  const editLetter=e.target.closest("[data-edit-letter]");if(editLetter){
    const letter=state.futureLetters.find(item=>item.id===editLetter.dataset.editLetter);
    if(letter)openForm("future",{...letter,contextId:letter.id});return
  }
  const deleteLetter=e.target.closest("[data-delete-letter]");if(deleteLetter){
    const letter=state.futureLetters.find(item=>item.id===deleteLetter.dataset.deleteLetter);if(!letter)return;
    if(!await confirmRemoval("删除未来信件？",`确定删除未来信件“${letter.title}”吗？`))return;
    if(letter._pendingAction!=="create")queueCloudDelete("future_letter",letter.id);
    state.futureLetters=state.futureLetters.filter(item=>item.id!==letter.id);
    save("未来信件已删除");render();
    return
  }
  const letterButton=e.target.closest("[data-open-letter]");if(letterButton){const item=state.futureLetters.find(x=>x.id===letterButton.dataset.openLetter);if(item)openLetter(item);return}
  const videoButton=e.target.closest("[data-video]");if(videoButton){openVideo(videoButton.dataset.video,videoButton.dataset.videoPath||"");return}
  const attachment=e.target.closest("[data-attachment]");if(attachment){
    const url=attachment.dataset.attachmentPath?await persistentMediaUrl(attachment.dataset.attachmentPath,attachment.dataset.attachment):attachment.dataset.attachment;
    if(window.AppNative?.isNative){
      try{
        await window.AppNative.saveUrl(url,attachment.dataset.attachmentName||"附件");
      }catch(error){toast(`附件打开失败：${error.message}`)}
      return
    }
    const link=document.createElement("a");link.href=url;link.target="_blank";link.rel="noopener";link.click();return
  }
  const financeShift=e.target.closest("[data-finance-shift]");if(financeShift){financeMonth=shiftMonth(financeMonth,Number(financeShift.dataset.financeShift)*(financeAnnual?12:1));render();return}
  if(e.target.closest("[data-finance-annual]")){financeAnnual=!financeAnnual;render();return}
  const financeOwnerButton=e.target.closest("[data-finance-owner]");if(financeOwnerButton){financeOwner=financeOwnerButton.dataset.financeOwner;render();return}
  const editExpense=e.target.closest("[data-edit-expense]");if(editExpense){const item=state.expenses.find(x=>x.id===editExpense.dataset.editExpense);if(item)openForm("expense",{...item,contextId:item.id});return}
  const deleteExpense=e.target.closest("[data-delete-expense]");if(deleteExpense){
    const item=state.expenses.find(x=>x.id===deleteExpense.dataset.deleteExpense);if(!item)return;
    if(!await confirmRemoval("删除支出记录？",`确定删除 ${monthLabel(item.month)} 的“${item.category}”记录吗？`))return;
    queueCloudDelete("expense",item.id);
    state.expenses=state.expenses.filter(x=>x.id!==item.id);save("支出记录已删除");render();return
  }
  const monthShift=e.target.closest("[data-intimacy-month]");if(monthShift){intimacyMonth=shiftMonth(intimacyMonth,Number(monthShift.dataset.intimacyMonth));render();return}
  if(e.target.closest("[data-intimacy-today]")){intimacyMonth=today().slice(0,7);render();return}
  const heart=e.target.closest(".intimacy-day");if(heart){
    const dateValue=heart.dataset.intimacyDate||heart.getAttribute("aria-label")?.slice(0,10);
    const record=state.intimacy.find(item=>item.id===heart.dataset.intimacyId)
      ||state.intimacy.find(item=>item.date===dateValue);
    if(record)openIntimacyDetail(record);else openForm("intimacy",{date:dateValue});
    return
  }
  const lightbox=e.target.closest("[data-lightbox]");if(lightbox){
    if(lightbox.closest("#note-editor"))openNoteImageGallery(lightbox);
    else openLightbox(lightbox.dataset.lightbox,lightbox.dataset.lightboxPath||"");
    return
  }
  const memoryGallery=e.target.closest("[data-memory-gallery]");if(memoryGallery){openMemoryGallery(memoryGallery.dataset.memoryGallery);return}
  const galleryImage=e.target.closest("[data-memory-gallery-image]");if(galleryImage){
    activeMemoryGalleryIndex=Number(galleryImage.dataset.memoryGalleryImage)||0;
    showLightboxDialog();
    showMemoryGalleryImage();return
  }
  const memoryDetailImage=e.target.closest("[data-memory-detail-image]");if(memoryDetailImage){
    const memory=state.memories.find(item=>item.id===memoryDetailImage.dataset.memoryId);
    if(!memory)return;
    activeMemoryGallery=(memory.media||[]).filter(isVisualMedia).map(item=>({url:item.url||"",path:item.path||""}));
    activeMemoryGalleryIndex=Math.min(activeMemoryGallery.length-1,Math.max(0,Number(memoryDetailImage.dataset.memoryDetailImage)||0));
    lightboxTouchSwipeEnabled=false;
    if(!activeMemoryGallery.length)return;
    showLightboxDialog();
    showMemoryGalleryImage();return
  }
  const galleryShift=e.target.closest("[data-gallery-shift]");if(galleryShift&&activeMemoryGallery.length>1){
    activeMemoryGalleryIndex=(activeMemoryGalleryIndex+Number(galleryShift.dataset.galleryShift)+activeMemoryGallery.length)%activeMemoryGallery.length;
    showMemoryGalleryImage();return
  }
  const photoView=e.target.closest("[data-home-photo-view]");if(photoView){openLightbox(photoView.dataset.homePhotoView,photoView.dataset.homePhotoPath||"");return}
  const photoDetail=e.target.closest("[data-home-photo-detail]");
  if(photoDetail&&!e.target.closest("button,a,input,select,textarea")){openHomePhotoDetail(photoDetail.dataset.homePhotoDetail);return}
  const setCover=e.target.closest("[data-home-set-cover]");if(setCover){
    const photo=uniqueHomePhotos([state.homePhoto,...(state.homePhotos||[])]).find(item=>photoKey(item)===setCover.dataset.homeSetCover);
    if(!photo)return;
    state.homePhoto={...photo};state.homePhotos=uniqueHomePhotos([photo,...(state.homePhotos||[])]);
    await persistNow("首页封面已切换");openHomeAlbum();render();return
  }
  const deletePhoto=e.target.closest("[data-home-delete-photo]");if(deletePhoto){
    const key=deletePhoto.dataset.homeDeletePhoto;
    const photos=uniqueHomePhotos([state.homePhoto,...(state.homePhotos||[])]);
    const photo=photos.find(item=>photoKey(item)===key);if(!photo)return;
    if(!await confirmRemoval("从相册删除？",`确定从相册删除“${photo.title||"这张照片"}”吗？`))return;
    queueCloudDelete(
      "home_photo",
      String(photo.id||photo.path||photo.url),
      photo.sourceMemoryId?[]:[photo.path,photo.thumbPath]
    );
    if(!photo.sourceMemoryId){
      if(photo.offlineId)deletePendingMedia(photo.offlineId).catch(()=>{});
    }
    const remaining=photos.filter(item=>photoKey(item)!==key);
    if(photoKey(state.homePhoto)===key)state.homePhoto=remaining.find(item=>item.kind!=="video")||clone(demo.homePhoto);
    state.homePhotos=remaining;
    save("照片已从相册删除");openHomeAlbum();render();return
  }
  if(e.target.closest("#sync")){
    if(window.CloudStore?.status().ready)syncCloud(true);
    else toast("本地数据已保存；登录后可跨设备同步");
  }
  if(e.target.closest("#space-control, #account-control, [data-account-open]")){openAccountDialog();return}
});

document.querySelector("#intimacy-edit").addEventListener("click",()=>{
  const record=state.intimacy.find(item=>item.id===activeIntimacyId);
  if(!record)return;
  document.querySelector("#intimacy-detail-dialog").close();
  openForm("intimacy",{...record,contextId:record.id});
});
document.querySelector("#intimacy-remove").addEventListener("click",()=>{
  document.querySelector("#intimacy-detail-dialog").close();
  document.querySelector("#intimacy-remove-dialog").showModal();
});
document.querySelector("#intimacy-remove-confirm").addEventListener("click",async()=>{
  const button=document.querySelector("#intimacy-remove-confirm");
  const record=state.intimacy.find(item=>item.id===activeIntimacyId);
  if(!record)return;
  button.disabled=true;
  try{
    queueCloudDelete("intimacy",record.id);
    state.intimacy=state.intimacy.filter(item=>item.id!==record.id);
    activeIntimacyId="";
    save((record.type||"heart")==="heart"?"这颗心已经移除":"日历记录已删除");
    document.querySelector("#intimacy-remove-dialog").close();
    render();
  }catch(error){toast(error.message)}
  finally{button.disabled=false}
});

document.querySelector("#letter-edit").addEventListener("click",()=>{
  const letter=state.futureLetters.find(item=>item.id===activeLetterId);
  if(!letter)return;
  document.querySelector("#letter-dialog").close();
  openForm("future",{...letter,contextId:letter.id});
});
document.querySelector("#letter-delete").addEventListener("click",async()=>{
  const letter=state.futureLetters.find(item=>item.id===activeLetterId);
  if(!letter||!await confirmRemoval("删除未来信件？",`确定删除未来信件“${letter.title}”吗？`))return;
  if(letter._pendingAction!=="create")queueCloudDelete("future_letter",letter.id);
  state.futureLetters=state.futureLetters.filter(item=>item.id!==letter.id);
  activeLetterId="";
  document.querySelector("#letter-dialog").close();
  save("未来信件已删除");render();
});
document.querySelector("#home-photo-detail-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  if(!form.reportValidity())return;
  const nextTitle=form.elements.title.value.trim();
  const nextDate=form.elements.date.value;
  const nextCaption=form.elements.caption.value.trim();
  const key=activeHomePhotoKey;
  if(!key)return;
  const submit=form.querySelector('[type="submit"]');
  if(submit.disabled)return;
  const unlockSubmit=lockSubmitButton(submit);
  try{
    const changes={title:nextTitle,date:nextDate,caption:nextCaption,updatedAt:timestamp()};
    if(photoKey(state.homePhoto||{})===key)state.homePhoto={...state.homePhoto,...changes};
    state.homePhotos=(state.homePhotos||[]).map(photo=>
      photoKey(photo)===key?{...photo,...changes}:photo
    );
    await persistNow("照片信息已修改");
    document.querySelector("#home-photo-detail-dialog").close();
    if(document.querySelector("#home-album-dialog").open)renderHomeAlbum();
    render();
  }catch(error){toast(`照片信息保存失败：${error.message}`)}
  finally{unlockSubmit()}
});
document.querySelector(".note-toolbar").addEventListener("click",async e=>{
  const command=e.target.closest("[data-note-command]");
  if(command){
    applyNoteCommand(command.dataset.noteCommand);
    return;
  }
  const color=e.target.closest("[data-note-color]");
  if(color){
    applyNoteCommand("foreColor",color.dataset.noteColor);
    return;
  }
  if(e.target.closest("[data-note-check]")){
    applyNoteCommand("insertHTML",'<div><span data-note-checkbox="false" contenteditable="false">☐</span>&nbsp;</div>');
    return;
  }
  if(e.target.closest("#note-insert-image")){
    saveNoteSelection();
    document.querySelector("#note-inline-image-input").click();
    return;
  }
  if(e.target.closest("#note-record-audio")){
    try{await toggleAudioRecording()}catch(error){
      const denied=error.name==="NotAllowedError"||error.code==="MIC_DENIED"||/permission denied/i.test(error.message);
      if(!document.querySelector("#note-dialog")?.open)return;
      showNoteMediaStatus(denied
        ?window.AppNative?.isNative
          ?"请在手机设置里允许亮月时光使用麦克风，再试一次"
          :"请在浏览器地址栏的网站权限中允许麦克风，并检查系统是否允许该浏览器使用麦克风"
        :error.message);
    }
  }
});
document.querySelector(".note-toolbar").addEventListener("mousedown",e=>{
  if(e.target.closest("button"))e.preventDefault();
});
document.querySelector(".note-toolbar").addEventListener("pointerdown",e=>{
  if(e.target.closest("button,select"))e.preventDefault();
});
document.addEventListener("selectionchange",saveNoteSelection);
document.querySelector("#note-editor").addEventListener("compositionstart",()=>{
  captureNoteCaretBeforeInput();
  noteComposing=true;
});
document.querySelector("#note-editor").addEventListener("compositionend",()=>{
  noteComposing=false;
  saveNoteSelection();
  stabilizeNoteCaretAfterInput();
});
document.querySelector("#note-editor").addEventListener("beforeinput",()=>{
  if(!noteComposing)captureNoteCaretBeforeInput();
});
document.querySelector("#note-editor").addEventListener("keydown",e=>{
  if(e.key!=="Tab"||e.altKey||e.ctrlKey||e.metaKey)return;
  const editor=e.currentTarget;
  const selection=window.getSelection();
  if(!selection?.rangeCount)return;
  const range=selection.getRangeAt(0);
  let node=range.commonAncestorContainer;
  if(node.nodeType===Node.TEXT_NODE)node=node.parentElement;
  const listItem=node?.closest?.("li");
  if(!listItem||!editor.contains(listItem))return;
  e.preventDefault();
  document.execCommand(e.shiftKey?"outdent":"indent",false,null);
  saveNoteSelection();
});
document.querySelector("#note-editor").addEventListener("input",saveNoteSelection);
document.querySelector("#note-editor").addEventListener("input",syncNoteAttachmentMarkers);
document.querySelector("#note-editor").addEventListener("input",resizeNoteEditor);
document.querySelector("#note-editor").addEventListener("input",stabilizeNoteCaretAfterInput);
document.querySelector("#note-editor").addEventListener("load",resizeNoteEditor,true);
document.querySelector("#note-editor").addEventListener("focus",()=>{
  syncNoteViewport();
  setTimeout(()=>scheduleNoteCaretVisibility(true),320);
});
document.querySelector("#note-editor").addEventListener("blur",()=>setTimeout(syncNoteViewport,0));
document.querySelector("#note-editor-title").addEventListener("input",event=>{
  document.querySelector("#note-form").elements.title.value=event.currentTarget.value;
});
document.querySelector("#note-editor-title").addEventListener("focus",()=>{
  document.querySelector("#note-dialog").classList.remove("note-editor-active");
  restoreNoteToolbar();
});
window.visualViewport?.addEventListener("resize",()=>{
  syncDialogVisualViewport();
  syncNoteEditorLayout();
  syncNoteViewport();
  if(document.querySelector("#lightbox-dialog")?.open)syncLightboxViewport();
});
window.visualViewport?.addEventListener("scroll",()=>{
  syncDialogVisualViewport();
  syncNoteViewport();
  if(document.querySelector("#lightbox-dialog")?.open)syncLightboxViewport();
});
window.addEventListener("resize",()=>{
  syncDialogVisualViewport();
  syncMemoryDetailScroll();
  syncNoteEditorLayout();
  if(document.querySelector("#lightbox-dialog")?.open)syncLightboxViewport();
});
syncDialogVisualViewport();
document.querySelector("#note-dialog").addEventListener("close",()=>{
  if(document.querySelector("#note-dialog").open)return;
  noteEditSession+=1;
  const recording=activeAudioRecorder;
  activeAudioRecorder=null;
  if(recording)Promise.resolve(recording.discard()).catch(console.warn);
  document.querySelector("#note-record-audio").classList.remove("active");
  restoreNoteToolbar();
  unlockNoteViewportZoom();
  unlockNotePage();
  resetNoteViewport();
  requestAnimationFrame(syncDialogVisualViewport);
  noteInitialSnapshot="";
  noteCaretBeforeInput=null;
  clearTimeout(noteCaretSettleTimer);
});
document.querySelector("#note-discard-confirm").addEventListener("click",discardNoteAfterKeyboard);
document.querySelector("#note-dialog").addEventListener("cancel",event=>{
  if(event.target!==event.currentTarget)return;
  event.preventDefault();
  closeNoteEditor();
});
document.querySelector("#note-dialog").addEventListener("touchstart",event=>{
  if(!matchMedia("(max-width: 680px)").matches||!event.touches.length)return;
  noteTouchY=event.touches[0].clientY;
},{passive:true});
document.querySelector("#note-dialog").addEventListener("touchmove",event=>{
  if(!matchMedia("(max-width: 680px)").matches||!event.touches.length)return;
  const toolbar=event.target.closest(".note-toolbar");
  if(toolbar)return;
  const fields=event.target.closest(".note-editor-fields");
  if(!fields){
    event.preventDefault();
    return;
  }
  const currentY=event.touches[0].clientY;
  const deltaY=currentY-noteTouchY;
  noteTouchY=currentY;
  const atTop=fields.scrollTop<=0;
  const atBottom=fields.scrollTop+fields.clientHeight>=fields.scrollHeight-1;
  if((atTop&&deltaY>0)||(atBottom&&deltaY<0))event.preventDefault();
},{passive:false});
document.querySelector("#note-editor").addEventListener("click",e=>{
  const checkbox=e.target.closest("[data-note-checkbox]");
  if(checkbox){
    const checked=checkbox.dataset.noteCheckbox!=="true";
    checkbox.dataset.noteCheckbox=String(checked);
    checkbox.textContent=checked?"☑":"☐";
    saveNoteSelection();
  }
  scheduleNoteCaretVisibility(true);
});
document.querySelector("#note-export").addEventListener("click",async()=>{
  try{await exportNoteImage();toast("长图已保存")}catch(error){toast(`保存失败：${error.message}`)}
});
document.querySelector("#note-delete").addEventListener("click",()=>{
  const note=state.notes.find(item=>item.id===activeNoteId);
  deleteSharedNote(note,{closeEditor:true});
});

document.addEventListener("keydown",event=>{
  if(!["Enter"," "].includes(event.key))return;
  if(event.target.closest?.("button,a,input,select,textarea"))return;
  const memoryDetail=event.target.closest?.("[data-memory-detail]");
  if(memoryDetail){
    event.preventDefault();
    openMemoryDetail(memoryDetail.dataset.memoryDetail);
    return;
  }
  const photoDetail=event.target.closest?.("[data-home-photo-detail]");
  if(photoDetail){
    event.preventDefault();
    openHomePhotoDetail(photoDetail.dataset.homePhotoDetail);
  }
});

const lightboxStage=document.querySelector("#lightbox-stage");
const protectedDialogSelector="#home-album-dialog, #memory-detail-dialog, #home-photo-detail-dialog, #form-dialog, #video-dialog, #delete-dialog";
function dialogScrollableTarget(target,dialog,deltaY){
  let element=target instanceof Element?target:target?.parentElement;
  while(element&&dialog.contains(element)){
    const overflow=getComputedStyle(element).overflowY;
    if(["auto","scroll"].includes(overflow)&&element.scrollHeight>element.clientHeight+1){
      if(deltaY<0&&element.scrollTop>0
        ||deltaY>0&&element.scrollTop+element.clientHeight<element.scrollHeight-1)return element;
      return null;
    }
    if(element===dialog)break;
    element=element.parentElement;
  }
  return null;
}
document.addEventListener("wheel",event=>{
  const dialog=event.target.closest?.(protectedDialogSelector);
  if(!dialog?.open||event.ctrlKey||!event.deltaY)return;
  if(dialog.id==="video-dialog"&&event.target.closest?.("video"))return;
  if(!dialogScrollableTarget(event.target,dialog,event.deltaY))event.preventDefault();
},{capture:true,passive:false});
const dialogTouchStarts=new Map();
document.addEventListener("touchstart",event=>{
  const dialog=event.target.closest?.(protectedDialogSelector);
  if(!dialog)return;
  for(const touch of event.changedTouches)dialogTouchStarts.set(touch.identifier,touch.clientY);
},{capture:true,passive:true});
document.addEventListener("touchmove",event=>{
  const dialog=event.target.closest?.(protectedDialogSelector);
  if(!dialog||event.touches.length!==1)return;
  if(dialog.id==="video-dialog"&&event.target.closest?.("video"))return;
  const touch=event.touches[0];
  const startY=dialogTouchStarts.get(touch.identifier);
  if(startY===undefined)return;
  dialogTouchStarts.set(touch.identifier,touch.clientY);
  const deltaY=startY-touch.clientY;
  if(deltaY&&!dialogScrollableTarget(event.target,dialog,deltaY))event.preventDefault();
},{capture:true,passive:false});
document.addEventListener("touchend",event=>{
  for(const touch of event.changedTouches)dialogTouchStarts.delete(touch.identifier);
},{capture:true,passive:true});
document.addEventListener("touchcancel",event=>{
  for(const touch of event.changedTouches)dialogTouchStarts.delete(touch.identifier);
},{capture:true,passive:true});
document.querySelector("#lightbox-image").addEventListener("load",()=>{
  document.querySelector("#lightbox-image").style.visibility="";
  resetLightboxTransform();
  requestAnimationFrame(fitLightboxImage);
});
lightboxStage.addEventListener("pointerdown",event=>{
  event.preventDefault();
  if(lightboxGalleryAnimating)return;
  lightboxZoomAnimation?.cancel();
  lightboxZoomAnimation=null;
  lightboxStage.setPointerCapture?.(event.pointerId);
  lightboxGesture.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(lightboxGesture.pointers.size===1){
    cancelLightboxFollowGesture();
    lightboxFollowGesture.pointerId=event.pointerId;
    lightboxGesture.tapPointer=event.pointerId;
    lightboxGesture.tapStartX=event.clientX;
    lightboxGesture.tapStartY=event.clientY;
    lightboxGesture.tapMoved=false;
    lightboxGesture.gestureWasMulti=false;
  }
  if(lightboxGesture.pointers.size===2){
    cancelLightboxFollowGesture();
    clearPendingLightboxTap();
    const [a,b]=[...lightboxGesture.pointers.values()];
    const stageRect=lightboxStage.getBoundingClientRect();
    lightboxGesture.startDistance=Math.hypot(a.x-b.x,a.y-b.y)||1;
    lightboxGesture.startScale=lightboxGesture.scale;
    lightboxGesture.pinchStartMidX=(a.x+b.x)/2;
    lightboxGesture.pinchStartMidY=(a.y+b.y)/2;
    lightboxGesture.pinchOriginX=lightboxGesture.x;
    lightboxGesture.pinchOriginY=lightboxGesture.y;
    lightboxGesture.pinchCenterX=stageRect.left+stageRect.width/2;
    lightboxGesture.pinchCenterY=stageRect.top+stageRect.height/2;
    lightboxGesture.dragPointer=null;
    lightboxGesture.tapMoved=true;
    lightboxGesture.gestureWasMulti=true;
  }else if(lightboxGesture.scale>1){
    lightboxGesture.dragPointer=event.pointerId;
    lightboxGesture.dragStartX=event.clientX;
    lightboxGesture.dragStartY=event.clientY;
    lightboxGesture.dragOriginX=lightboxGesture.x;
    lightboxGesture.dragOriginY=lightboxGesture.y;
  }
});
lightboxStage.addEventListener("pointermove",event=>{
  if(!lightboxGesture.pointers.has(event.pointerId))return;
  lightboxGesture.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(lightboxGesture.tapPointer===event.pointerId&&Math.hypot(
    event.clientX-lightboxGesture.tapStartX,
    event.clientY-lightboxGesture.tapStartY
  )>10)lightboxGesture.tapMoved=true;
  if(lightboxGesture.pointers.size>=2){
    cancelLightboxFollowGesture();
    event.preventDefault();
    const [a,b]=[...lightboxGesture.pointers.values()];
    const distance=Math.hypot(a.x-b.x,a.y-b.y)||1;
    const nextScale=lightboxGesture.startScale*distance/lightboxGesture.startDistance;
    if(isTouchImageViewer()){
      setLightboxPinchScale(nextScale,(a.x+b.x)/2,(a.y+b.y)/2);
    }else{
      setLightboxScale(nextScale);
    }
    return;
  }
  if(isTouchImageViewer()
    &&lightboxGesture.scale===1
    &&lightboxFollowGesture.pointerId===event.pointerId
    &&!lightboxGalleryAnimating){
    const deltaX=event.clientX-lightboxGesture.tapStartX;
    const deltaY=event.clientY-lightboxGesture.tapStartY;
    const absX=Math.abs(deltaX);
    const absY=Math.abs(deltaY);
    if(!lightboxFollowGesture.mode){
      if(lightboxTouchSwipeEnabled
        &&activeMemoryGallery.length>1
        &&absX>8
        &&absX>absY*1.08){
        startLightboxFollowGesture("horizontal",deltaX<0?1:-1);
      }else if(deltaY>8&&absY>absX*1.08){
        startLightboxFollowGesture("down");
      }
    }
    if(lightboxFollowGesture.mode==="horizontal"){
      event.preventDefault();
      const direction=deltaX<0?1:-1;
      if(direction!==lightboxFollowGesture.direction){
        lightboxFollowGesture.direction=direction;
        prepareLightboxFollowPreview(direction);
      }
      lightboxFollowGesture.deltaX=deltaX;
      lightboxFollowGesture.deltaY=deltaY;
      updateLightboxFollowPosition();
      return;
    }
    if(lightboxFollowGesture.mode==="down"){
      event.preventDefault();
      lightboxFollowGesture.deltaX=deltaX;
      lightboxFollowGesture.deltaY=Math.max(0,deltaY);
      updateLightboxFollowPosition();
      return;
    }
  }
  if(lightboxGesture.scale>1&&lightboxGesture.dragPointer===event.pointerId){
    event.preventDefault();
    lightboxGesture.x=lightboxGesture.dragOriginX+event.clientX-lightboxGesture.dragStartX;
    lightboxGesture.y=lightboxGesture.dragOriginY+event.clientY-lightboxGesture.dragStartY;
    applyLightboxTransform();
  }
});
function finishLightboxPointer(event,{cancelled=false}={}){
  const pointerCount=lightboxGesture.pointers.size;
  const isTapPointer=lightboxGesture.tapPointer===event.pointerId;
  const deltaX=event.clientX-lightboxGesture.tapStartX;
  const deltaY=event.clientY-lightboxGesture.tapStartY;
  const canUseTouchGesture=isTouchImageViewer()
    &&pointerCount===1
    &&isTapPointer
    &&!lightboxGesture.gestureWasMulti
    &&!cancelled;
  const followMode=lightboxFollowGesture.pointerId===event.pointerId
    ?lightboxFollowGesture.mode
    :"";
  lightboxGesture.pointers.delete(event.pointerId);
  if(lightboxGesture.dragPointer===event.pointerId)lightboxGesture.dragPointer=null;
  if(followMode){
    event.preventDefault();
    event.stopPropagation();
    clearPendingLightboxTap();
    preventLightboxClickThrough();
    finishLightboxFollowGesture({cancelled});
  }else if(canUseTouchGesture){
    event.preventDefault();
    event.stopPropagation();
    const isDownwardDismiss=lightboxGesture.scale===1
      &&!lightboxGalleryAnimating
      &&deltaY>=30
      &&Math.abs(deltaY)>Math.abs(deltaX)*1.2;
    const isHorizontalSwipe=lightboxTouchSwipeEnabled
      &&lightboxGesture.scale===1
      &&activeMemoryGallery.length>1
      &&!lightboxGalleryAnimating
      &&Math.abs(deltaX)>=50
      &&Math.abs(deltaX)>Math.abs(deltaY)*1.2;
    if(isDownwardDismiss){
      clearPendingLightboxTap();
      preventLightboxClickThrough();
      closeLightboxViewer();
    }else if(isHorizontalSwipe){
      clearPendingLightboxTap();
      const slideDirection=deltaX<0?1:-1;
      activeMemoryGalleryIndex=(activeMemoryGalleryIndex+slideDirection+activeMemoryGallery.length)%activeMemoryGallery.length;
      showMemoryGalleryImage({slideDirection});
    }else if(!lightboxGesture.tapMoved&&Math.abs(deltaX)<10&&Math.abs(deltaY)<10){
      handleLightboxTouchTap(event.clientX,event.clientY);
    }
  }else if(!isTouchImageViewer()
    &&pointerCount===1
    &&isTapPointer
    &&!lightboxGesture.gestureWasMulti
    &&!lightboxGesture.tapMoved
    &&Math.abs(deltaX)<10
    &&Math.abs(deltaY)<10
    &&!cancelled){
    event.preventDefault();
    setLightboxScaleAtPoint(lightboxGesture.scale>1?1:2.5,event.clientX,event.clientY);
  }
  if(isTapPointer)lightboxGesture.tapPointer=null;
  if(lightboxGesture.pointers.size===1&&lightboxGesture.scale>1){
    const [pointerId,point]=lightboxGesture.pointers.entries().next().value;
    lightboxGesture.dragPointer=pointerId;
    lightboxGesture.dragStartX=point.x;
    lightboxGesture.dragStartY=point.y;
    lightboxGesture.dragOriginX=lightboxGesture.x;
    lightboxGesture.dragOriginY=lightboxGesture.y;
  }
}
lightboxStage.addEventListener("pointerup",finishLightboxPointer);
lightboxStage.addEventListener("pointercancel",event=>finishLightboxPointer(event,{cancelled:true}));
document.addEventListener("click",event=>{
  if(!suppressNextLightboxClick)return;
  suppressNextLightboxClick=false;
  clearTimeout(suppressLightboxClickTimer);
  event.preventDefault();
  event.stopImmediatePropagation();
},true);
lightboxStage.addEventListener("wheel",event=>{
  event.preventDefault();
  setLightboxScaleAtPoint(lightboxGesture.scale*(event.deltaY<0?1.18:0.85),event.clientX,event.clientY);
},{passive:false});
const lightboxDialog=document.querySelector("#lightbox-dialog");
const videoDialog=document.querySelector("#video-dialog");
videoDialog.addEventListener("close",()=>{
  const player=document.querySelector("#video-player");
  player.pause();player.removeAttribute("src");player.load();
  videoDialog.style.width="";videoDialog.style.height="";
  document.documentElement.classList.remove("video-dialog-open");
  requestAnimationFrame(()=>window.scrollTo(videoPageScroll.x,videoPageScroll.y));
});
videoDialog.addEventListener("cancel",event=>{
  event.preventDefault();
  videoDialog.querySelector(".close-dialog")?.click();
});
lightboxDialog.addEventListener("cancel",event=>{
  if(isTouchImageViewer()&&lightboxHistoryActive){
    event.preventDefault();
    history.back();
  }
});
window.addEventListener("popstate",()=>{
  if(!lightboxHistoryActive)return;
  lightboxHistoryActive=false;
  lightboxHistoryClosing=true;
  if(lightboxDialog.open)lightboxDialog.close();
});
lightboxDialog.addEventListener("close",()=>{
  lightboxGalleryAnimationToken++;
  lightboxImageRequestToken++;
  lightboxZoomAnimation?.cancel();
  lightboxZoomAnimation=null;
  clearPendingLightboxTap();
  lightboxGalleryAnimating=false;
  cancelLightboxFollowGesture();
  lightboxGallerySlideClone?.remove();
  lightboxGallerySlideClone=null;
  document.querySelector("#lightbox-image").style.visibility="";
  if(lightboxHistoryActive&&!lightboxHistoryClosing){
    lightboxHistoryActive=false;
    history.back();
  }
  lightboxHistoryClosing=false;
  resetLightboxTransform();
  requestAnimationFrame(()=>window.scrollTo(lightboxPageScroll.x,lightboxPageScroll.y));
});
document.addEventListener("error",event=>{
  const image=event.target;
  if(!(image instanceof HTMLImageElement)||!image.dataset.avatarFallback||image.dataset.avatarFallbackUsed)return;
  image.dataset.avatarFallbackUsed="true";
  backfillAvatarThumbnail(image);
  image.src=image.dataset.avatarFallback;
},true);
document.querySelector("#note-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  if(!form.reportValidity())return;
  if(activeAudioRecorder||noteAudioBusy)return showNoteMediaStatus("请先结束录音");
  const submit=form.querySelector('[type="submit"]');
  if(submit.disabled)return;
  const unlockSubmit=lockSubmitButton(submit);
  try{
    const input=form.elements.attachments;
    const newAttachments=await resolveImages(preparedFiles.get(input)||[],"shared");
    const data=formValues(form);
    const content=sanitizeNoteHtml(document.querySelector("#note-editor").innerHTML);
    if(!plainTextFromHtml(content).trim())throw new Error("请填写笔记正文");
    const values={
      title:data.title.trim(),content,
      tags:data.tags.split(/[，,]/).map(tag=>tag.trim()).filter(Boolean),
      pinned:data.pinned==="true",updatedAt:timestamp()
    };
    const existing=state.notes.find(item=>item.id===activeNoteId);
    if(existing){
      const keptIds=new Set(activeNoteAttachments.map(item=>item.id));
      removeCloudMedia((existing.attachments||[]).filter(item=>!keptIds.has(item.id)));
      Object.assign(existing,values);
      existing.attachments=[...activeNoteAttachments,...newAttachments];
    }else{
      state.notes.unshift({id:id(),...values,attachments:newAttachments,createdAt:timestamp(),createdBy:currentOwnerKey(),visibility:"shared"});
    }
    save(existing?"笔记已修改":"笔记已保存");
    closeNoteEditor({force:true});
    activeNoteId="";activeNoteAttachments=[];render();
  }catch(error){toast(error.message)}
  finally{unlockSubmit()}
});

document.querySelector("#record-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const submit=form.querySelector('[type="submit"]');
  if(submit.disabled)return;
  if(!form.reportValidity()){
    const invalid=form.querySelector(":invalid");
    const label=invalid?.closest(".field")?.querySelector("span")?.textContent;
    if(label)toast(`请填写“${label}”`);
    return;
  }
  const cfg=forms[form.dataset.type];
  const data=formValues(form);
  if(form.dataset.contextId)data.contextId=form.dataset.contextId;
  if(form.dataset.messageId)data.messageId=form.dataset.messageId;
  const unlockSubmit=lockSubmitButton(submit);
  try{
    await cfg.submit(data);
    flushLocalState();
    document.querySelector("#form-dialog").close();
    try{render()}
    catch(error){
      console.error("Render after save failed",error);
      toast("记录已保存，页面显示遇到问题，请刷新查看");
    }
    if(animateHeartDate)setTimeout(()=>{animateHeartDate="";if(route==="health")render()},650);
  }catch(error){toast(error.message)}
  finally{unlockSubmit()}
});

function hasPendingLocalMedia(value){
  if(!value||typeof value!=="object")return false;
  if(value.pendingUpload||value.coverPendingUpload||value.offlineId||value.coverOfflineId||value._pendingAction)return true;
  return Object.values(value).some(hasPendingLocalMedia);
}
function hasUnsyncedLocalChanges(){
  return Boolean(
    hasUnsavedNoteChanges()
    ||
    syncMeta.dirty
    ||syncInProgress
    ||localSaveTimer
    ||syncMeta.pendingDeletes?.length
    ||syncMeta.pendingMediaDeletes?.length
    ||hasPendingLocalMedia(state)
  );
}
window.addEventListener("beforeunload",event=>{
  if(!hasUnsyncedLocalChanges())return;
  try{flushLocalState()}catch{}
  event.preventDefault();
  event.returnValue="";
});
window.setInterval(autoSync,AUTO_SYNC_INTERVAL);
document.querySelector("#home-album-grid").addEventListener("scroll",event=>{
  const grid=event.currentTarget;
  const photos=orderedHomePhotos([state.homePhoto,...(state.homePhotos||[])]).filter(photo=>
    albumYear==="all"||String(photo.date||photo.createdAt||"").startsWith(albumYear)
  );
  if(
    albumVisibleCount>=photos.length
    ||grid.scrollTop+grid.clientHeight<grid.scrollHeight-180
  )return;
  const scrollTop=grid.scrollTop;
  albumVisibleCount=Math.min(photos.length,albumVisibleCount+ALBUM_BATCH_SIZE);
  renderHomeAlbum();
  grid.scrollTop=scrollTop;
});
document.addEventListener("scroll",event=>{
  const list=event.target;
  if(
    !(list instanceof Element)
    ||!list.matches("[data-home-activity-list]")
    ||homeActivityLoading
    ||list.scrollTop+list.clientHeight<list.scrollHeight-8
  )return;
  const eventCount=lifeEvents().length;
  if(homeActivityVisibleCount>=eventCount)return;
  homeActivityLoading=true;
  const scrollTop=list.scrollTop;
  requestAnimationFrame(()=>{
    homeActivityVisibleCount=Math.min(eventCount,homeActivityVisibleCount+HOME_ACTIVITY_BATCH_SIZE);
    renderHomeActivities();
    const updated=document.querySelector("[data-home-activity-list]");
    if(updated)updated.scrollTop=scrollTop;
    homeActivityLoading=false;
  });
},true);

if(!window.AppNative?.isNative&&"serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
try{storeLocalState(false)}catch{}
render();
hydratePendingImages().catch(()=>{});
window.CloudStore?.init({
  onStatus(status){
    cloudStatus=status;
    syncAuthGate();
    syncSpaceStatus();
    if(status.signedIn||!status.configured)render();
  },
  onRemoteChange(){
    if(syncInProgress||Date.now()<ignoreRemoteUntil)return;
    window.CloudStore?.getSpaceVersion?.().then(version=>{
      if(syncInProgress||Date.now()<ignoreRemoteUntil)return;
      if(version&&syncMeta.spaceVersion&&version!==syncMeta.spaceVersion){
        updateSyncMeta({remoteChanged:true});
      }else if(version&&version===syncMeta.spaceVersion&&syncMeta.remoteChanged){
        updateSyncMeta({remoteChanged:false});
      }
    }).catch(()=>{});
  }
}).then(status=>{
  cloudStatus=status;
  syncAuthGate();
  syncSpaceStatus();
  if(status.ready){
    if(syncMeta.dirty){
      render();
      toast("检测到本机待同步记录，已保留本机内容");
    }else pullCloud(false);
  }
  else if(status.signedIn||!status.configured)render();
}).catch(error=>{
  cloudStatus=window.CloudStore?.status()||cloudStatus;
  syncAuthGate();
  if(cloudStatus.signedIn||!cloudStatus.configured)render();
  const feedback=document.querySelector("#login-feedback");
  if(feedback)feedback.textContent="暂时无法连接云端，请检查网络后重试。";
  toast(`云端初始化失败：${error.message}`);
});
document.querySelector("#account-dialog").addEventListener("close",unlockAccountPage);
