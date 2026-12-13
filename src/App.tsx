import { useEffect, useMemo, useRef, useState } from "react";
import {
  AudioLines, ChevronDown, Clapperboard, Download, Film, FolderOpen,
  ImagePlus, Layers3, Music2, Play, Pause, Settings2, Sparkles,
  Subtitles, Type, Upload, WandSparkles, X, Volume2
} from "lucide-react";

type Asset = { id: string; file: File; url: string; kind: "image" | "video" | "audio" | "subtitle" | "font" };
type LyricLayer = {id:string;name:string;text:string;x:number;y:number;fontSize:number;color:string;visible:boolean};
type StylePreset = {id:string;name:string;style:LineStyle};
type WordStyle = {color?:string;fontSize?:number;fontWeight?:number};
type Tab = "media" | "lyrics" | "fonts" | "templates" | "effects";
type LyricCue = { time: number; text: string; end?: number };
type LyricAnimation = string;
type TextEffect = string;
type LyricLayout = string;
type LineStyle = {fontFamily?:string;fontSize?:number;color?:string;animation?:LyricAnimation;effect?:TextEffect;layout?:LyricLayout;opacity?:number;outline?:number;shadow?:number;letterSpacing?:number;lineSpacing?:number;animationSpeed?:number;animationDelay?:number;keyframeStartScale?:number;keyframeEndScale?:number;keyframeStartOpacity?:number;keyframeEndOpacity?:number};
type ImageEffect = "warm-film" | "dreamy" | "vignette" | "noir" | "vintage" | "cyberpunk" | "cold" | "sunset" | "fade" | "high-contrast" | "matte" | "none";
type MotionTheme = "cinematic" | "kinetic" | "pop" | "editorial" | "ballad" | "horror";
type MotionVariation = {theme:MotionTheme;lineStyles:Record<number,LineStyle>;fontFamily:string;fontSize:number;textColor:string;lyricAnimation:LyricAnimation;textEffect:TextEffect;lyricLayout:LyricLayout;selectedBackground:string;imageEffect:ImageEffect};



const FONT_CATALOG = ["Georgia","Arial","Impact","Trebuchet MS","Courier New","Palatino Linotype","Times New Roman","Verdana","Tahoma","Arial Black","Arial Narrow","Garamond","Book Antiqua","Comic Sans MS","Lucida Sans","Lucida Console","Century Gothic","Franklin Gothic Medium","Segoe UI","Brush Script MT","Roboto","Open Sans","Lato","Montserrat","Oswald","Raleway","Poppins","Merriweather","Playfair Display","Nunito","PT Sans","Ubuntu","Rubik","Work Sans","DM Sans","Inter","Manrope","Outfit","Plus Jakarta Sans","Figtree","Source Sans 3","Source Serif 4","Roboto Condensed","Roboto Slab","Roboto Mono","IBM Plex Sans","IBM Plex Serif","IBM Plex Mono","Libre Baskerville","Cormorant Garamond","Bebas Neue","Anton","Archivo","Barlow","Barlow Condensed","Josefin Sans","Quicksand","Mulish","Karla","Cabin","Arvo","Bitter","Crimson Text","EB Garamond","Libre Franklin","Space Grotesk","Space Mono","Fira Sans","Fira Mono","Inconsolata","JetBrains Mono","DM Mono","Alegreya","Alegreya Sans","Cinzel","Prata","Abril Fatface","Lobster","Pacifico","Dancing Script","Satisfy","Caveat","Great Vibes","Permanent Marker","Righteous","Archivo Black","Teko","Rajdhani","Exo 2","Titillium Web","Comfortaa","Signika","Asap","Assistant","Heebo","Kanit","Prompt","Mitr","Sarabun","Noto Sans","Noto Serif","Noto Sans Tamil","Noto Serif Tamil","Catamaran","Mukta Malar","Hind Madurai","Arima Madurai","Baloo Thambi 2","Tiro Tamil","Kavivanar","Pavanam","Meera Inimai","Noto Sans Tamil UI","Latha","Vijaya","Nirmala UI","Tamil Sangam MN","Tangerine","Bodoni Moda","Vollkorn"];
const ANIMATION_BASES = [["fade","Fade"],["slide","Slide"],["zoom","Zoom"],["bounce","Bounce"],["rotate","Rotate"],["flip","Flip"],["blur","Blur reveal"],["type","Typewriter"],["wave","Wave"],["glitch","Glitch"]];
const ANIMATION_CORE_VARIANTS:Record<string,string>={fade:"medium",slide:"medium",zoom:"medium",bounce:"medium",rotate:"medium",flip:"medium",blur:"medium",type:"medium",wave:"medium",glitch:"medium"};
const ANIMATION_CATALOG = ANIMATION_BASES.map(([id,label])=>({value:id+"-"+ANIMATION_CORE_VARIANTS[id],label,base:id,variant:ANIMATION_CORE_VARIANTS[id]}));
const EFFECT_BASES = [["glow","Glow"],["shadow","Shadow"],["outline","Outline"],["gradient","Gradient"],["metal","Metallic"],["blur","Blur trail"],["neon","Neon"],["karaoke","Karaoke"],["glass","Glass"],["stroke","Double stroke"]];
const EFFECT_CORE_VARIANTS:Record<string,string>={glow:"medium",shadow:"medium",outline:"medium",gradient:"medium",metal:"medium",blur:"medium",neon:"medium",karaoke:"medium",glass:"medium",stroke:"medium"};
const EFFECT_CATALOG = EFFECT_BASES.map(([id,label])=>({value:id+"-"+EFFECT_CORE_VARIANTS[id],label,base:id,variant:EFFECT_CORE_VARIANTS[id]}));
const LAYOUT_BASES = [["center","Centered"],["left","Left aligned"],["right","Right aligned"],["top","Top title"],["bottom","Bottom subtitle"],["stack","Word stack"],["bar","Highlight bar"],["box","Rounded box"],["frame","Frame"],["circle","Circle"]];
const LAYOUT_CORE_VARIANTS:Record<string,string>={center:"balanced",left:"balanced",right:"balanced",top:"cinema",bottom:"caption",stack:"balanced",bar:"balanced",box:"balanced",frame:"balanced",circle:"balanced"};
const LAYOUT_CATALOG = LAYOUT_BASES.map(([id,label],index)=>({value:id+"-"+LAYOUT_CORE_VARIANTS[id],label,base:id,variant:LAYOUT_CORE_VARIANTS[id],index}));
const BACKGROUND_THEMES = [
  ["cinematic","Cinematic",["#07111f","#16365a","#6c315d"]],
  ["nature","Nature",["#0c3027","#3f7955","#b6a56b"]],
  ["romance","Romance",["#3c102e","#a33d65","#f1a6a8"]],
  ["anime","Anime",["#17245b","#5c4bc4","#f58cbd"]],
  ["devotional","Devotional",["#3b1609","#a95718","#f4cf73"]],
  ["abstract","Abstract",["#111827","#2563a5","#a855f7"]],
  ["space","Space",["#05051e","#24206c","#0d8798"]],
  ["urban","Urban",["#151515","#414b58","#d45c38"]],
  ["dream","Dream",["#4b477c","#9c8dc9","#f0c4dc"]],
  ["ocean","Ocean",["#032b45","#087e8b","#78d5c5"]]
] as const;
const BACKGROUND_CATALOG = BACKGROUND_THEMES.map(([id,label,colors],themeIndex)=>({id:id+"-0",label,colors,themeIndex,index:0,css:"radial-gradient(circle at 25% 25%, "+colors[2]+"99, transparent 42%), linear-gradient(135deg, "+colors[0]+", "+colors[1]+" 52%, "+colors[2]+")"}));

function getImageEffectFilter(value:ImageEffect):string { const filters:Record<ImageEffect,string>={"warm-film":"sepia(.2) saturate(1.22) contrast(1.04)","dreamy":"saturate(1.16) brightness(1.1) blur(.15px)","vignette":"contrast(1.12) brightness(.86)","noir":"grayscale(1) contrast(1.3) brightness(.88)","vintage":"sepia(.42) saturate(.82) contrast(.92)","cyberpunk":"saturate(1.8) hue-rotate(18deg) contrast(1.18)","cold":"saturate(.82) hue-rotate(165deg) contrast(1.08)","sunset":"sepia(.22) saturate(1.55) hue-rotate(-12deg) brightness(1.05)","fade":"saturate(.72) contrast(.82) brightness(1.12)","high-contrast":"contrast(1.55) saturate(1.12)","matte":"contrast(.88) saturate(.88) brightness(1.08)","none":"none"};return filters[value]??"none";}
function getAnimationPreviewStyle(value:string):React.CSSProperties { const item=ANIMATION_CATALOG.find(x=>x.value===value); if(!item)return {}; const speed=item.variant==="fast"?.35:item.variant==="slow"?1.35:.7; const name=({fade:"lyricFadeUp",slide:"lyricSlideLeft",zoom:"lyricBeatPop",bounce:"lyricBounce",rotate:"lyricRotateIn",flip:"lyricFlipIn",blur:"lyricBlurReveal",type:"lyricType",wave:"lyricWave",glitch:"lyricGlitch"} as Record<string,string>)[item.base]; return {animation:name+" "+speed+"s cubic-bezier(.2,.8,.2,1) both",transformOrigin:"center"}; }
function getEffectPreviewStyle(value:string,outline:number):React.CSSProperties { const item=EFFECT_CATALOG.find(x=>x.value===value); if(!item)return {}; const amount=({subtle:.35,soft:.6,medium:1,bold:1.35,intense:1.8} as Record<string,number>)[item.variant]??1; const glow=(12*amount)+"px"; const shadows:Record<string,string>={glow:"0 0 "+glow+" currentColor",shadow:"2px 3px "+glow+" #000",outline:"0 0 0 "+Math.max(1,outline*amount)+"px #111",gradient:"0 2px 18px #b6a0ff",metal:"0 2px 16px #d6a34b",blur:"0 0 "+glow+" #fff8",neon:"0 0 "+glow+" #65eaff,0 0 "+(24*amount)+"px #279cff",karaoke:"0 0 14px #ffd34f",glass:"0 2px 18px #9deaff99",stroke:"2px 2px 0 #111, -2px -2px 0 #fff"}; return {textShadow:shadows[item.base],WebkitTextStroke:item.base==="outline"||item.base==="stroke"?Math.max(1,outline*amount)+"px #111":undefined,filter:item.base==="blur"?"blur("+(0.3*amount)+"px)":undefined,background:item.base==="glass"?"#ffffff24":item.base==="karaoke"?"linear-gradient(90deg,#ffe17b,#fff 55%,#ffe17b)":undefined,backgroundClip:item.base==="gradient"||item.base==="metal"||item.base==="karaoke"?"text":undefined,WebkitBackgroundClip:item.base==="gradient"||item.base==="metal"||item.base==="karaoke"?"text":undefined,color:item.base==="metal"?"#f4cf7a":item.base==="gradient"||item.base==="karaoke"?"transparent":undefined}; }
function getLayoutPreviewStyle(value:string):React.CSSProperties { const item=LAYOUT_CATALOG.find(x=>x.value===value); if(!item)return {}; const widths:Record<string,string>={compact:"62%",balanced:"78%",wide:"94%",narrow:"48%",airy:"84%",cinema:"88%",caption:"92%",poster:"76%",minimal:"68%"}; const padding:Record<string,string>={compact:"5px 9px",balanced:"10px 16px",wide:"12px 22px",narrow:"7px 10px",airy:"18px 24px",cinema:"14px 22px",caption:"7px 14px",poster:"16px 20px",minimal:"2px 4px"}; const style:React.CSSProperties={width:widths[item.variant],padding:padding[item.variant],boxSizing:"border-box",textAlign:item.base==="left"?"left":item.base==="right"?"right":"center"}; if(item.base==="top"){style.top="54%";style.bottom="auto";style.transform="translate(-50%,-50%)";} if(item.base==="bottom"){style.top="80%";style.bottom="auto";style.transform="translate(-50%,-50%)";} if(item.base==="left"){style.left="8%";style.transform="translate(0,-50%)";} if(item.base==="right"){style.left="auto";style.right="8%";style.transform="translate(0,-50%)";} if(item.base==="stack"){style.display="grid";style.gap="5px";} if(item.base==="bar"){style.background="rgba(255,190,70,.28)";style.borderBlock="1px solid #ffd36f88";} if(item.base==="box"){style.background="#050914aa";style.border="1px solid #ffffff66";style.borderRadius="14px";style.backdropFilter="blur(8px)";} if(item.base==="frame"){style.border="2px solid currentColor";style.outline="1px solid #ffffff66";style.outlineOffset="5px";} if(item.base==="circle"){style.border="2px solid currentColor";style.borderRadius="50%";style.aspectRatio="1";style.display="grid";style.placeItems="center";} return style; }
function parseTimestamp(value: string) {
  const match = value.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})(?:[,.](\d{1,3}))?/);
  if (match) return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]) + Number("0." + (match[4] ?? "0"));
  const short = value.trim().match(/^(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?/);
  if (short) return Number(short[1]) * 60 + Number(short[2]) + Number("0." + (short[3] ?? "0"));
  return 0;
}
function parseLyrics(source: string): LyricCue[] {
  const lrc: LyricCue[] = [];
  const lrcPattern = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  source.split(/\r?\n/).forEach((line) => {
    const matches = [...line.matchAll(lrcPattern)];
    if (!matches.length) return;
    const last = matches[matches.length - 1];
    const text = line.slice((last.index ?? 0) + last[0].length).trim();
    if (!text || /^([a-z]+):/i.test(text)) return;
    matches.forEach((match) => {
      const fraction = match[3] ? Number("0." + match[3]) : 0;
      lrc.push({ time: Number(match[1]) * 60 + Number(match[2]) + fraction, text });
    });
  });
  if (lrc.length) return lrc.sort((a, b) => a.time - b.time);

  const srt: LyricCue[] = [];
  const normalized = source.replace(/\r/g, "");
  const blocks = normalized.trim().split(/\n\s*\n/);
  for (const block of blocks) {
    const lines = block.split("\n");
    const timeLine = lines.find((line) => line.includes("-->"));
    if (!timeLine) continue;
    const timeMatch = timeLine.match(/(\d{1,2}:\d{2}:\d{2}[,.]\d{1,3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[,.]\d{1,3})/);
    if (!timeMatch) continue;
    const textStart = lines.indexOf(timeLine) + 1;
    const text = lines.slice(textStart).join(" ").replace(/<[^>]*>/g, "").trim();
    if (text) srt.push({ time: parseTimestamp(timeMatch[1]), end: parseTimestamp(timeMatch[2]), text });
  }
  return srt.sort((a, b) => a.time - b.time);
}
function cleanLyricLine(line: string) {
  return line.replace(/^\s*\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]\s*/, "")
    .replace(/^\s*\d+\s*$/, "").trim();
}
function timeLabel(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  const cs = Math.floor((seconds % 1) * 100).toString().padStart(2, "0");
  return m + ":" + s + "." + cs;
}

function App() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [lyrics, setLyrics] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("lyrics");
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);
  const [selectedAudioId, setSelectedAudioId] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(42);
  const [fontFamily, setFontFamily] = useState("Georgia");
  const [textColor, setTextColor] = useState("#ffffff");
  const [quality, setQuality] = useState("1080p");
  const [fps, setFps] = useState("30");
  const [bitrate, setBitrate] = useState("16");
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportFrames, setExportFrames] = useState(0);
  const [exportTotalFrames, setExportTotalFrames] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [muteVideoAudio, setMuteVideoAudio] = useState(false);
  const [exportFormat, setExportFormat] = useState<"webm" | "mp4">("webm");
  const [imageDurations, setImageDurations] = useState<Record<string, number>>({});
  const [lyricPosition, setLyricPosition] = useState({ x: 50, y: 78 });
  const [lyricSelected, setLyricSelected] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);
  const [motionTheme,setMotionTheme]=useState<MotionTheme>("cinematic");
  const [motionPart,setMotionPart]=useState<"animation"|"effect"|"layout"|"color">("animation");
  const [motionHistory,setMotionHistory]=useState<MotionVariation[]>([]);
  const [motionHistoryIndex,setMotionHistoryIndex]=useState(-1);
  const [removedTemplates,setRemovedTemplates]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem("uls-removed-templates")||"[]")}catch{return[]}});
  const [customTemplates,setCustomTemplates]=useState<Array<{id:string;name:string;style:LineStyle;background?:string;imageEffect?:ImageEffect;aspectRatio?:"16:9"|"9:16"}>>(()=>{try{return JSON.parse(localStorage.getItem("uls-custom-templates")||"[]")}catch{return[]}});
  const [lyricAnimation, setLyricAnimation] = useState<LyricAnimation>("fade-medium");
  const [imageEffect, setImageEffect] = useState<ImageEffect>("warm-film");
  const [selectedBackground, setSelectedBackground] = useState("cinematic-0");
  const [lineStyles, setLineStyles] = useState<Record<number, LineStyle>>({});
  const [styleScope, setStyleScope] = useState<"current" | "selected" | "all">("current");
  const [selectedLineIndices, setSelectedLineIndices] = useState<number[]>([]);
  const [styleUndo, setStyleUndo] = useState<Record<number, LineStyle>[]>([]);
  const [styleRedo, setStyleRedo] = useState<Record<number, LineStyle>[]>([]);
  const [textEffect, setTextEffect] = useState<TextEffect>("shadow-medium");
  const [lyricLayout, setLyricLayout] = useState<LyricLayout>("center-balanced");
  const [textOpacity, setTextOpacity] = useState(100);
  const [outlineThickness, setOutlineThickness] = useState(3);
  const [shadowIntensity, setShadowIntensity] = useState(65);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [lineSpacing, setLineSpacing] = useState(120);
  const [animationSpeed, setAnimationSpeed] = useState(100);
  const [animationDelay, setAnimationDelay] = useState(70);
  const imageCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const exportCanvasRef = useRef<HTMLCanvasElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const cancelExportRef = useRef(false);
  const exportFrameRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [mode, setMode] = useState<"simple" | "advanced">("simple");
  const [mobileWorkspace, setMobileWorkspace] = useState<"editor" | "inspector">("editor");
  const [manualCues, setManualCues] = useState<LyricCue[]>([]);
  const [syncIndex, setSyncIndex] = useState(0);
  const [waveformBars, setWaveformBars] = useState<number[]>([]);
  const [beatMarkers, setBeatMarkers] = useState<number[]>([]);
  const [snapToBeat, setSnapToBeat] = useState(true);
  const [wordCueTimes, setWordCueTimes] = useState<Record<number, number[]>>({});
  const [lyricLayers, setLyricLayers] = useState<LyricLayer[]>([]);
  const [stylePresets, setStylePresets] = useState<StylePreset[]>([]);
  const [wordStyles, setWordStyles] = useState<Record<string,WordStyle>>({});
  const [selectedWordIndex, setSelectedWordIndex] = useState(0);
  const [performanceMode, setPerformanceMode] = useState(false);
  const [timelineZoom, setTimelineZoom] = useState(1);
  const [notice, setNotice] = useState("Ready. Import a song and timed lyrics to start.");
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imageAssets = assets.filter((a) => a.kind === "image" || a.kind === "video");
  const audioAssets = assets.filter((a) => a.kind === "audio");
  const fontAssets = assets.filter((a) => a.kind === "font");
  const fontKey = fontAssets.map((asset) => asset.id).join("|");
  const uploadedFontFamily = (asset: Asset) => "Uploaded_" + asset.id.replace(/-/g, "");
  const selectedAudio = audioAssets.find((a) => a.id === selectedAudioId) ?? audioAssets[0];
  const activePreview = assets.find((a) => a.id === selectedAsset && (a.kind === "image" || a.kind === "video")) ?? imageAssets[0];
  const activeVideoId = activePreview?.kind === "video" ? activePreview.id : null;
  const parsedCues = useMemo(() => parseLyrics(lyrics), [lyrics]);
  const plainLines = useMemo(() => lyrics.split(/\r?\n/).map(cleanLyricLine).filter((line) => line && !line.startsWith("#") && !line.startsWith("[interlude")), [lyrics]);
  const cues = parsedCues.length ? parsedCues : manualCues;
  const effectiveCues = cues.length ? cues : (activeTemplate && duration > 0 ? plainLines.map((text, index) => ({ time: index * duration / Math.max(1, plainLines.length), end: (index + 1) * duration / Math.max(1, plainLines.length), text })) : []);
  const activeCue = [...effectiveCues].reverse().find((cue) => currentTime >= cue.time && (cue.end === undefined || currentTime <= cue.end));
  const activeCueIndex = effectiveCues.findIndex((cue) => cue === activeCue);
  const nextCueTime = activeCueIndex >= 0 ? effectiveCues[activeCueIndex + 1]?.time : undefined;
  const karaokeEnd = activeCue?.end ?? nextCueTime ?? ((activeCue?.time ?? currentTime) + 3);
  const karaokeProgress = activeCue ? Math.max(0, Math.min(0.999, (currentTime - activeCue.time) / Math.max(0.25, karaokeEnd - activeCue.time))) : 0;
  const activeWordTimes = wordCueTimes[activeCueIndex];
  const activeWordIndex = activeCue ? (activeWordTimes?.length ? activeWordTimes.filter(time=>currentTime>=time).length-1 : Math.floor(karaokeProgress * Math.max(1, activeCue.text.trim().split(/\s+/).length))) : -1;
  const previewLyric = activeCue?.text ?? (effectiveCues.length ? "" : plainLines[0] ?? "");
  const activeLineStyle = lineStyles[activeCueIndex] ?? {};
  const selectedFontFamily = activeLineStyle.fontFamily ?? fontFamily;
  const selectedFontSize = activeLineStyle.fontSize ?? fontSize;
  const selectedTextColor = activeLineStyle.color ?? textColor;
  const selectedAnimation = activeLineStyle.animation ?? lyricAnimation;
  const selectedTextEffect = activeLineStyle.effect ?? textEffect;
  const selectedLayout = activeLineStyle.layout ?? lyricLayout;
  const selectedOpacity = activeLineStyle.opacity ?? textOpacity;
  const selectedOutline = activeLineStyle.outline ?? outlineThickness;
  const selectedShadow = activeLineStyle.shadow ?? shadowIntensity;
  const selectedLetterSpacing = activeLineStyle.letterSpacing ?? letterSpacing;
  const selectedLineSpacing = activeLineStyle.lineSpacing ?? lineSpacing;
  const selectedAnimationSpeed = activeLineStyle.animationSpeed ?? animationSpeed;
  const selectedAnimationDelay = activeLineStyle.animationDelay ?? animationDelay;
  const keyframeStartScale = activeLineStyle.keyframeStartScale ?? 92;
  const keyframeEndScale = activeLineStyle.keyframeEndScale ?? 100;
  const keyframeStartOpacity = activeLineStyle.keyframeStartOpacity ?? 0;
  const keyframeEndOpacity = activeLineStyle.keyframeEndOpacity ?? 100;
  const keyframeProgress = activeCue ? Math.max(0,Math.min(1,(currentTime-activeCue.time)/Math.max(.25,(activeCue.end??nextCueTime??activeCue.time+3)-activeCue.time))) : 1;
  const keyframeScale = (keyframeStartScale+(keyframeEndScale-keyframeStartScale)*keyframeProgress)/100;
  const keyframeOpacity = (keyframeStartOpacity+(keyframeEndOpacity-keyframeStartOpacity)*keyframeProgress)/100;
  const updateActiveLineStyle = (patch: LineStyle) => {
    if (activeCueIndex < 0 && styleScope === "current") { setNotice("Play a timed lyric line or choose All lines."); return; }
    const targets = styleScope === "all"
      ? effectiveCues.map((_, index) => index)
      : styleScope === "selected"
        ? selectedLineIndices
        : [activeCueIndex];
    if (!targets.length || targets.some(index => index < 0)) { setNotice("Select one or more lyric lines first."); return; }
    setStyleUndo(history => [...history.slice(-49), lineStyles]);
    setStyleRedo([]);
    setLineStyles(previous => {
      const next = {...previous};
      targets.forEach(index => { next[index] = {...next[index], ...patch}; });
      return next;
    });
    setNotice("Style applied to " + targets.length + " lyric line(s).");
  };
  const undoStyle = () => {
    if (!styleUndo.length) return;
    const previous = styleUndo[styleUndo.length - 1];
    setStyleRedo(history => [...history, lineStyles]);
    setStyleUndo(history => history.slice(0, -1));
    setLineStyles(previous);
    setNotice("Undo: previous lyric styles restored.");
  };
  const redoStyle = () => {
    if (!styleRedo.length) return;
    const next = styleRedo[styleRedo.length - 1];
    setStyleUndo(history => [...history, lineStyles]);
    setStyleRedo(history => history.slice(0, -1));
    setLineStyles(next);
    setNotice("Redo: lyric styles restored.");
  };
  const saveStylePreset = () => { const style={fontFamily:selectedFontFamily,fontSize:selectedFontSize,color:selectedTextColor,animation:selectedAnimation,effect:selectedTextEffect,layout:selectedLayout,opacity:selectedOpacity,outline:selectedOutline,shadow:selectedShadow,letterSpacing:selectedLetterSpacing,lineSpacing:selectedLineSpacing,animationSpeed:selectedAnimationSpeed,animationDelay:selectedAnimationDelay}; setStylePresets(current=>[...current,{id:crypto.randomUUID(),name:"My lyric preset "+(current.length+1),style}]); setNotice("Current lyric styling saved to custom presets."); };
  const applyStylePreset = (preset:StylePreset) => updateActiveLineStyle(preset.style);
  const setActiveWordStyle = (patch:WordStyle) => { if(activeCueIndex<0)return; const key=activeCueIndex+"-"+selectedWordIndex; setWordStyles(current=>({...current,[key]:{...current[key],...patch}})); };
  const addLyricLayer = () => { if (lyricLayers.length >= 80) { setNotice("Maximum 80 extra text layers reached."); return; } const layer:LyricLayer={id:crypto.randomUUID(),name:"Extra lyric layer "+(lyricLayers.length+1),text:"",x:50,y:22+lyricLayers.length*12,fontSize:30,color:"#ffe1a7",visible:true}; setLyricLayers(current=>[...current,layer]); setNotice("New editable lyric layer added."); };
  const updateLyricLayer = (id:string,patch:Partial<LyricLayer>) => setLyricLayers(current=>current.map(layer=>layer.id===id?{...layer,...patch}:layer));
  const removeLyricLayer = (id:string) => setLyricLayers(current=>current.filter(layer=>layer.id!==id));
  const lineCount = plainLines.length;
  useEffect(()=>{localStorage.setItem("uls-removed-templates",JSON.stringify(removedTemplates));},[removedTemplates]);
  useEffect(()=>{localStorage.setItem("uls-custom-templates",JSON.stringify(customTemplates));},[customTemplates]);

  useEffect(() => {
    if (!playing || !imageAssets.length || activePreview?.kind === "video") return;
    const stills = imageAssets.filter((asset) => asset.kind === "image");
    const cycle = stills.reduce((sum, asset) => sum + (imageDurations[asset.id] ?? 8), 0);
    if (!cycle) return;
    let position = currentTime % cycle; let chosen = stills[0];
    for (const asset of stills) { const span = imageDurations[asset.id] ?? 8; if (position < span) { chosen = asset; break; } position -= span; }
    if (chosen && selectedAsset !== chosen.id) setSelectedAsset(chosen.id);
  }, [playing, activePreview?.kind, currentTime, imageDurations, selectedAudio?.id, assets]);

  // Image + lyrics projects can preview without a soundtrack: give them a usable timeline.
  useEffect(() => {
    if (selectedAudio || activePreview?.kind === "video" || !imageAssets.length) return;
    const imageLength = imageAssets.filter(asset => asset.kind === "image")
      .reduce((sum, asset) => sum + (imageDurations[asset.id] ?? 5), 0);
    const cueLength = Math.max(0, ...parsedCues.map(cue => cue.end ?? cue.time + 3),
      ...manualCues.map(cue => cue.end ?? cue.time + 3));
    const lineLength = plainLines.length * 3;
    const nextDuration = Math.max(3, cueLength, lineLength, imageLength);
    setDuration(current => Math.abs(current - nextDuration) > 0.05 ? nextDuration : current);
  }, [selectedAudio?.id, activePreview?.kind, imageAssets.length, imageDurations, parsedCues, manualCues, plainLines.length]);

  // A silent preview clock drives lyric cues and image slideshow transitions.
  useEffect(() => {
    if (!playing || selectedAudio || activePreview?.kind === "video" || !imageAssets.length) return;
    const timer = window.setInterval(() => {
      setCurrentTime(current => {
        const next = current + 0.1;
        if (duration > 0 && next >= duration) {
          window.clearInterval(timer);
          setPlaying(false);
          return 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing, selectedAudio?.id, activePreview?.kind, imageAssets.length, duration]);

  useEffect(() => {
    const cache: Record<string, HTMLImageElement> = {};
    assets.filter((asset) => asset.kind === "image").forEach((asset) => { const img = new Image(); img.src = asset.url; cache[asset.id] = img; });
    imageCacheRef.current = cache;
  }, [assets]);

  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [selectedAudio?.id, activeVideoId]);
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
    if (videoRef.current && !selectedAudio) videoRef.current.volume = volume;
  }, [volume, selectedAudio?.id, activeVideoId]);

  useEffect(() => {
    if (!playing || !selectedAudio || activePreview?.kind === "video" || activeTemplate) return;
    const stills = assets.filter((asset) => asset.kind === "image");
    if (!stills.length) return;
    let elapsed = 0;
    let target = stills[stills.length - 1];
    for (const still of stills) {
      const clipLength = imageDurations[still.id] ?? 5;
      if (currentTime < elapsed + clipLength) { target = still; break; }
      elapsed += clipLength;
    }
    if (target && selectedAsset !== target.id) setSelectedAsset(target.id);
  }, [currentTime, playing, selectedAudio?.id, activeVideoId, assets, imageDurations, selectedAsset, activeTemplate]);

  useEffect(() => {
    let cancelled = false;
    const faces = fontAssets.map((asset) => new FontFace(uploadedFontFamily(asset), "url(" + asset.url + ")"));
    Promise.all(faces.map((face) => face.load().catch(() => null))).then((loaded) => {
      if (!cancelled) loaded.forEach((face) => { if (face) document.fonts.add(face); });
    });
    return () => {
      cancelled = true;
      faces.forEach((face) => document.fonts.delete(face));
    };
  }, [fontKey]);
  useEffect(() => {
    let cancelled = false;
    if (!selectedAudio) { setWaveformBars([]); setBeatMarkers([]); return; }
    const context = new AudioContext();
    selectedAudio.file.arrayBuffer()
      .then(data => context.decodeAudioData(data))
      .then(buffer => {
        if (cancelled) return;
        const channel = buffer.getChannelData(0);
        const bucket = Math.max(1, Math.floor(channel.length / (performanceMode ? 100 : 220)));
        const bars: number[] = [];
        for (let start = 0; start < channel.length; start += bucket) {
          let energy = 0; const end = Math.min(channel.length, start + bucket);
          for (let i = start; i < end; i++) energy += channel[i] * channel[i];
          bars.push(Math.sqrt(energy / Math.max(1, end - start)));
        }
        const peak = Math.max(0.001, ...bars);
        const normalized = bars.map(value => value / peak);
        const mean = normalized.reduce((sum, value) => sum + value, 0) / Math.max(1, normalized.length);
        const markers: number[] = [];
        normalized.forEach((value, index) => {
          if (index > 1 && index < normalized.length - 1 && value > Math.max(0.48, mean * 1.65) && value >= normalized[index - 1] && value > normalized[index + 1]) {
            const time = index * buffer.duration / normalized.length;
            if (!markers.length || time - markers[markers.length - 1] > 0.22) markers.push(time);
          }
        });
        setWaveformBars(normalized);
        setBeatMarkers(markers);
      })
      .catch(() => { if (!cancelled) { setWaveformBars([]); setBeatMarkers([]); setNotice("Audio waveform unavailable for this file format. Manual lyric sync is still available."); } })
      .finally(() => { context.close().catch(() => undefined); });
    return () => { cancelled = true; };
  }, [selectedAudio?.id, performanceMode]);
  useEffect(() => {
    if (fontFamily.startsWith("Uploaded_") && !fontAssets.some((asset) => uploadedFontFamily(asset) === fontFamily)) {
      setFontFamily("Georgia");
    }
  }, [fontKey, fontFamily]);

  const addFiles = (files: FileList | null, kind: Asset["kind"]) => {
    if (!files?.length) return;
    const accepted = Array.from(files).filter((file) => {
      if (kind === "image") return file.type.startsWith("image/");
      if (kind === "video") return file.type.startsWith("video/") || /\\.(mp4|m4v|mov|webm)$/i.test(file.name);
      if (kind === "audio") return file.type.startsWith("audio/") || /\\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name);
      if (kind === "font") return /\.(ttf|otf|woff2?)$/i.test(file.name);
      return /\.(srt|lrc|txt)$/i.test(file.name);
    });
    const next = accepted.map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file), kind }));
    setAssets((current) => [...current, ...next]);
    if (kind === "image" || kind === "video") setSelectedAsset(next[0]?.id ?? selectedAsset);
    if (kind === "audio" && next[0]) setSelectedAudioId(next[0].id);
    if (kind === "subtitle" && accepted[0]) {
      accepted[0].text().then((text) => {
        setLyrics(text);
        setManualCues([]);
        setSyncIndex(0);
        setCurrentTime(0);
        setNotice(parsedCountMessage(text));
      });
    }
    setNotice(accepted.length ? "Added " + accepted.length + " " + kind + " file(s)." : "No supported " + kind + " files selected.");
  };
  const removeAsset = (id: string) => {
    const item = assets.find((a) => a.id === id);
    if (item) URL.revokeObjectURL(item.url);
    setAssets((current) => current.filter((a) => a.id !== id));
    if (selectedAsset === id) setSelectedAsset(null);
    if (selectedAudioId === id) setSelectedAudioId(null);
    setNotice("Asset removed.");
  };
  function parsedCountMessage(text: string) {
    const count = parseLyrics(text).length;
    return count ? "Imported " + count + " timed lyric cues." : "Lyrics imported. Use Tap to sync to add timings.";
  }
  const handlePlay = async () => {
    const audio = audioRef.current;
    const video = videoRef.current;
    const hasAudio = Boolean(selectedAudio && audio);
    const hasVideo = activePreview?.kind === "video" && Boolean(video);
    const hasImageSlideshow = activePreview?.kind === "image" && imageAssets.some(asset => asset.kind === "image");
    if (!hasAudio && !hasVideo && !hasImageSlideshow) {
      setNotice("Upload an image, MP4 video or MP3/WAV soundtrack before pressing Play.");
      return;
    }
    const currentlyPlaying = hasAudio && audio ? !audio.paused : hasVideo && video ? !video.paused : playing;
    if (currentlyPlaying) {
      audio?.pause();
      video?.pause();
      setPlaying(false);
      return;
    }
    try {
      if (hasAudio && audio) {
        if (hasVideo && video) {
          video.muted = true;
          if (video.readyState >= 1) video.currentTime = Math.min(audio.currentTime, Number.isFinite(video.duration) ? video.duration : audio.currentTime);
          await video.play();
        }
        await audio.play();
      } else if (hasVideo && video) {
        video.muted = muteVideoAudio;
        await video.play();
      } else if (hasImageSlideshow) {
        if (duration > 0 && currentTime >= duration) setCurrentTime(0);
      }
      setPlaying(true);
      setNotice("Playback started.");
    } catch (error) {
      audio?.pause();
      video?.pause();
      setPlaying(false);
      const detail = error instanceof Error ? error.message : "Unknown playback error";
      setNotice("Playback failed: " + detail + ". For Android Chrome use MP4 H.264 video + AAC audio.");
    }
  };
  const seek = (value: number) => {
    if (audioRef.current && selectedAudio) audioRef.current.currentTime = value;
    if (videoRef.current && activePreview?.kind === "video") {
      try { videoRef.current.currentTime = value; } catch { /* metadata may still be loading */ }
    }
    setCurrentTime(value);
  };
  const syncVideoToAudio = (time: number) => {
    const video = videoRef.current;
    if (!video || !selectedAudio || !Number.isFinite(time)) return;
    if (Math.abs(video.currentTime - time) > 0.35 && video.readyState >= 1) {
      try { video.currentTime = time; } catch { /* wait for video metadata */ }
    }
  };
  const tapSync = () => {
    if (parsedCues.length) {
      setNotice("Your LRC/SRT timestamps are already synchronized. Edit the timestamps in the lyrics source if needed.");
      return;
    }
    const line = plainLines[syncIndex];
    if (!line) {
      setNotice("No more lyric lines to sync. Add or edit lyrics first.");
      return;
    }
    const syncTime = snapToBeat && beatMarkers.length ? beatMarkers.reduce((best, marker) => Math.abs(marker-currentTime) < Math.abs(best-currentTime) ? marker : best, beatMarkers[0]) : currentTime;
    const next = [...manualCues, { time: syncTime, text: line }].sort((a, b) => a.time - b.time);
    setManualCues(next);
    setSyncIndex((i) => i + 1);
    setNotice("Synced line " + (syncIndex + 1) + " at " + timeLabel(syncTime) + (syncTime !== currentTime ? " (nearest beat)." : "."));
  };
  const editCueTiming = (index: number, field: "time" | "end", value: number) => {
    const source = parsedCues.length ? parsedCues : manualCues;
    const next = source.map((cue, cueIndex) => ({...cue, end: cue.end ?? source[cueIndex + 1]?.time ?? duration ?? cue.time + 3}));
    if (!next[index]) return;
    if (field === "time") next[index].time = Math.max(0, Math.min(value, (next[index].end ?? value + 0.05) - 0.05));
    else next[index].end = Math.max(next[index].time + 0.05, value);
    if (parsedCues.length) setLyrics(source.map(cue => cue.text).join("\n"));
    setManualCues(next); setSyncIndex(next.length); setNotice("Lyric cue timing updated. Preview and export use the edited timing.");
  };
  const updateWordTime = (cueIndex:number,wordIndex:number,value:number) => { const cue=effectiveCues[cueIndex]; if(!cue)return; const words=cue.text.trim().split(/\s+/); const current=wordCueTimes[cueIndex]??words.map((_,i)=>cue.time+(i+.5)*((cue.end??effectiveCues[cueIndex+1]?.time??duration??cue.time+3)-cue.time)/words.length); const next=[...current]; next[wordIndex]=Math.max(cue.time,Math.min(value,cue.end??effectiveCues[cueIndex+1]?.time??duration??value)); setWordCueTimes(previous=>({...previous,[cueIndex]:next})); };
  const autoTimeWords = () => {
    if (!effectiveCues.length || !duration) { setNotice("Load a song and add timed lyrics first."); return; }
    const next: Record<number, number[]> = {};
    effectiveCues.forEach((cue,index)=>{ const words=cue.text.trim().split(/\s+/); const end=cue.end??effectiveCues[index+1]?.time??duration; const span=Math.max(.25,end-cue.time); next[index]=words.map((_,wordIndex)=>{ const target=cue.time+(wordIndex+.5)*span/words.length; const nearby=beatMarkers.filter(mark=>Math.abs(mark-target)<Math.min(.22,span/Math.max(2,words.length))); return nearby.length?nearby.reduce((best,mark)=>Math.abs(mark-target)<Math.abs(best-target)?mark:best,nearby[0]):target; }); });
    setWordCueTimes(next); setNotice("Audio-assisted word timing estimated for "+Object.keys(next).length+" lyric lines. Review timing in playback.");
  };
  const clearSync = () => { setManualCues([]); setSyncIndex(0); setNotice("Manual lyric timing cleared."); };
  const autoTimeLyrics = () => {
    if (parsedCues.length) { setNotice("LRC/SRT timestamps already exist. Remove or edit source timestamps before auto timing."); return; }
    if (!plainLines.length || !duration) { setNotice("Upload and load a song, then add lyric lines before auto timing."); return; }
    const count = plainLines.length;
    const generated = plainLines.map((text, index) => ({time: duration * index / count, end: duration * (index + 1) / count, text}));
    setManualCues(generated); setSyncIndex(count); setNotice("Auto timing created for " + count + " lines across the song. Review and fine-tune the cue points.");
  };
  const applyPulseTemplate = () => {
    // Fresh template: uses the currently uploaded media and lyrics, with a self-contained demo fallback.
    const demoLines = [
      "உன் நினைவில் நான் வாழ்கிறேன்",
      "வானம் முழுவதும் உன் நிறமே",
      "காற்றோடு பேசும் என் இதயம்",
      "Every moment feels like a dream",
      "நிலவொளியில் நம் பாதைகள்",
      "Forever in this melody"
    ];
    const sourceLines = plainLines.length ? plainLines : demoLines;
    const stills = assets.filter(asset => asset.kind === "image");
    const perImage = 5;
    const imageLength = stills.length * perImage;
    const existingCueEnd = Math.max(0,
      ...parsedCues.map(cue => cue.end ?? cue.time + 3),
      ...manualCues.map(cue => cue.end ?? cue.time + 3));
    const timelineLength = Math.max(18, duration || 0, imageLength, existingCueEnd, sourceLines.length * 3);
    if (stills.length) {
      setImageDurations(Object.fromEntries(stills.map(asset => [asset.id, perImage])));
      setSelectedAsset(stills[0].id);
    } else if (!activePreview) {
      setSelectedBackground("space-0");
    }
    const cues = parsedCues.length
      ? parsedCues
      : manualCues.length
        ? manualCues
        : sourceLines.map((text, index) => ({
            time: index * timelineLength / Math.max(1, sourceLines.length),
            end: (index + 1) * timelineLength / Math.max(1, sourceLines.length),
            text
          }));
    if (!parsedCues.length) setManualCues(cues);
    if (!selectedAudio || !duration) setDuration(timelineLength);
    setCurrentTime(0);
    setPlaying(false);

    const animations = ["zoom-medium", "fade-medium", "slide-medium", "wave-medium", "glitch-soft", "type-medium"];
    const effects = ["glow-soft", "gradient-medium", "karaoke-medium", "neon-soft", "shadow-medium", "glass-soft"];
    const layouts = ["center-balanced", "bar-balanced", "box-balanced", "center-wide", "bottom-balanced", "center-cinema"];
    const palette = ["#ffffff", "#ffe08a", "#a8f4ef", "#f5d8ff", "#c9dcff", "#ffd0a8"];
    const nextStyles: Record<number, LineStyle> = {};
    const nextWords: Record<string, WordStyle> = {};
    const nextWordTimes: Record<number, number[]> = {};

    cues.forEach((cue, index) => {
      nextStyles[index] = {
        fontFamily: "Noto Sans Tamil",
        fontSize: [32, 30, 34, 31, 33, 30][index % 6],
        color: palette[index % palette.length],
        animation: animations[index % animations.length],
        effect: effects[index % effects.length],
        layout: layouts[index % layouts.length],
        opacity: 100,
        outline: 2,
        shadow: 78,
        letterSpacing: 0,
        lineSpacing: 116,
        animationSpeed: 100,
        animationDelay: 45,
        keyframeStartScale: 92,
        keyframeEndScale: 100,
        keyframeStartOpacity: 0,
        keyframeEndOpacity: 100
      };
      const words = cue.text.trim().split(/\s+/);
      const cueEnd = cue.end ?? cues[index + 1]?.time ?? timelineLength;
      nextWordTimes[index] = words.map((_, wordIndex) =>
        cue.time + (wordIndex + 0.5) * Math.max(0.25, cueEnd - cue.time) / Math.max(1, words.length)
      );
      words.forEach((_, wordIndex) => {
        nextWords[index + "-" + wordIndex] = {
          color: wordIndex % 3 === 1 ? "#ffe08a" : wordIndex % 3 === 2 ? "#a8f4ef" : "#ffffff",
          fontSize: wordIndex % 4 === 1 ? 110 : 100,
          fontWeight: wordIndex % 2 === 0 ? 800 : 600
        };
      });
    });

    setLineStyles(nextStyles);
    setWordStyles(nextWords);
    setWordCueTimes(nextWordTimes);
    setStylePresets([
      {id:"pulse-cinema",name:"Pulse · Cinema",style:{fontFamily:"Noto Sans Tamil",fontSize:32,color:"#ffffff",animation:"zoom-medium",effect:"glow-soft",layout:"center-balanced",opacity:100,outline:2,shadow:78,lineSpacing:116}},
      {id:"pulse-karaoke",name:"Pulse · Karaoke",style:{fontFamily:"Noto Sans Tamil",fontSize:30,color:"#ffe08a",animation:"wave-medium",effect:"karaoke-medium",layout:"bar-balanced",opacity:100,outline:2,shadow:70,lineSpacing:116}},
      {id:"pulse-neon",name:"Pulse · Neon",style:{fontFamily:"Noto Sans Tamil",fontSize:34,color:"#a8f4ef",animation:"glitch-soft",effect:"neon-soft",layout:"box-balanced",opacity:100,outline:2,shadow:80,lineSpacing:112}}
    ]);
    setLyricLayers([
      {id:"pulse-title",name:"Opening title",text:"AURORA PULSE",x:50,y:13,fontSize:18,color:"#a8f4ef",visible:true},
      {id:"pulse-subtitle",name:"Subtitle",text:"YOUR STORY IN MOTION",x:50,y:20,fontSize:12,color:"#ffffff",visible:false},
      {id:"pulse-credit",name:"Closing credit",text:"LYRICS • LIGHT • MOTION",x:50,y:90,fontSize:12,color:"#ffe08a",visible:true}
    ]);
    setAspectRatio("16:9");
    setFontFamily("Noto Sans Tamil");
    setFontSize(32);
    setTextColor("#ffffff");
    setLyricPosition({x:50,y:65});
    setLyricAnimation("zoom-medium");
    setTextEffect("glow-soft");
    setLyricLayout("center-balanced");
    setTextOpacity(100);
    setOutlineThickness(2);
    setShadowIntensity(78);
    setLetterSpacing(0);
    setLineSpacing(116);
    setAnimationSpeed(100);
    setAnimationDelay(45);
    setImageEffect("dreamy");
    setSelectedBackground("space-0");
    setActiveTemplate("pulse-story");
    setActiveTab("templates");
    setNotice("Aurora Pulse template applied. Press Play: uploaded images and lyrics preview together; no soundtrack is required for image-only preview.");
  };
  const applyBalanceFutureTemplate = () => {
    // A separate future-forward preset built on the tested media/lyrics timeline.
    applyPulseTemplate();
    const palette = ["#e7ffff", "#7df9e8", "#ffd88a", "#c8d8ff", "#ffffff", "#a8fff1"];
    setLineStyles(previous => Object.fromEntries(Object.entries(previous).map(([key, style], index) => [key, {
      ...style,
      fontFamily: "Noto Sans Tamil",
      fontSize: [34, 32, 36, 33, 35, 32][index % 6],
      color: palette[index % palette.length],
      animation: ["fade-cinematic", "zoom-medium", "slide-slow", "wave-medium", "type-medium", "glow-soft"][index % 6],
      effect: ["glow-soft", "gradient-medium", "neon-soft", "glass-soft", "shadow-medium", "karaoke-medium"][index % 6],
      layout: ["center-cinema", "box-balanced", "center-wide", "bar-balanced", "bottom-balanced", "center-balanced"][index % 6],
      shadow: 82,
      outline: 2,
      keyframeStartScale: 96,
      keyframeEndScale: 103
    }])));
    setWordStyles(previous => Object.fromEntries(Object.entries(previous).map(([key, style], index) => [key, {
      ...style,
      color: index % 3 === 1 ? "#7df9e8" : index % 3 === 2 ? "#ffd88a" : "#ffffff",
      fontWeight: index % 2 === 0 ? 800 : 600
    }])));
    setStylePresets([
      {id:"balance-future-cinema",name:"Balance · Future Cinema",style:{fontFamily:"Noto Sans Tamil",fontSize:34,color:"#e7ffff",animation:"fade-cinematic",effect:"glow-soft",layout:"center-cinema",opacity:100,outline:2,shadow:82,lineSpacing:118}},
      {id:"balance-future-neon",name:"Balance · Future Neon",style:{fontFamily:"Noto Sans Tamil",fontSize:32,color:"#7df9e8",animation:"wave-medium",effect:"neon-soft",layout:"box-balanced",opacity:100,outline:2,shadow:85,lineSpacing:116}},
      {id:"balance-future-gold",name:"Balance · Future Gold",style:{fontFamily:"Noto Sans Tamil",fontSize:34,color:"#ffd88a",animation:"zoom-medium",effect:"gradient-medium",layout:"center-wide",opacity:100,outline:2,shadow:78,lineSpacing:116}}
    ]);
    setLyricLayers([
      {id:"balance-future-title",name:"Opening title",text:"BALANCE FUTURE",x:50,y:13,fontSize:19,color:"#7df9e8",visible:true},
      {id:"balance-future-subtitle",name:"Subtitle",text:"A NEW LIGHT • A NEW STORY",x:50,y:21,fontSize:12,color:"#ffffff",visible:false},
      {id:"balance-future-credit",name:"Closing credit",text:"FUTURE IN HARMONY",x:50,y:90,fontSize:12,color:"#ffd88a",visible:true}
    ]);
    setFontFamily("Noto Sans Tamil");
    setFontSize(34);
    setTextColor("#e7ffff");
    setLyricPosition({x:50,y:66});
    setLyricAnimation("fade-cinematic");
    setTextEffect("glow-soft");
    setLyricLayout("center-cinema");
    setShadowIntensity(82);
    setLineSpacing(118);
    setImageEffect("vignette");
    setSelectedBackground("space-1");
    setActiveTemplate("balance-future");
    setNotice("Balance Future applied. Existing uploads and lyrics are preserved; press Play to preview.");
  };
  const applyCoreMotionTemplate = () => {
    // Reuse the established media/lyrics timing setup, then apply a distinct recipe using only the 10 original core families.
    applyPulseTemplate();
    const palette = ["#fff7e6","#ffbd59","#8de3d1","#f2d6ff","#ffffff","#ff8b6a","#b9d6ff","#e6f2a2","#ffd1a8","#d8e2ff"];
    const animations = ["fade-medium","slide-medium","zoom-medium","bounce-medium","rotate-medium","flip-medium","blur-medium","type-medium","wave-medium","glitch-medium"];
    const effects = ["glow-medium","shadow-medium","outline-medium","gradient-medium","metal-medium","blur-medium","neon-medium","karaoke-medium","glass-medium","stroke-medium"];
    const layouts = ["center-balanced","left-balanced","right-balanced","top-cinema","bottom-caption","stack-balanced","bar-balanced","box-balanced","frame-balanced","circle-balanced"];
    setLineStyles(previous => Object.fromEntries(Object.entries(previous).map(([key, style], index) => [key, {
      ...style,
      fontFamily: "Noto Sans Tamil",
      fontSize: [34,32,33,31,30,34,32,33,31,32][index % 10],
      color: palette[index % 10],
      animation: animations[index % 10],
      effect: effects[index % 10],
      layout: layouts[index % 10],
      opacity: 100,
      outline: 2,
      shadow: 76,
      letterSpacing: index % 3 === 0 ? 1 : 0,
      lineSpacing: 118,
      animationSpeed: 100,
      animationDelay: 45,
      keyframeStartScale: 94,
      keyframeEndScale: 102,
      keyframeStartOpacity: 0,
      keyframeEndOpacity: 100
    }])));
    setWordStyles(previous => Object.fromEntries(Object.entries(previous).map(([key, style], index) => [key, {
      ...style,
      color: palette[index % palette.length],
      fontWeight: index % 2 === 0 ? 800 : 650
    }])));
    setStylePresets([
      {id:"core-motion-editorial",name:"Core Motion · Editorial",style:{fontFamily:"Noto Sans Tamil",fontSize:34,color:"#fff7e6",animation:"fade-medium",effect:"shadow-medium",layout:"center-balanced",opacity:100,outline:2,shadow:76,lineSpacing:118}},
      {id:"core-motion-neon",name:"Core Motion · Neon",style:{fontFamily:"Noto Sans Tamil",fontSize:32,color:"#8de3d1",animation:"glitch-medium",effect:"neon-medium",layout:"box-balanced",opacity:100,outline:2,shadow:82,lineSpacing:116}},
      {id:"core-motion-kinetic",name:"Core Motion · Kinetic",style:{fontFamily:"Noto Sans Tamil",fontSize:33,color:"#ffbd59",animation:"bounce-medium",effect:"gradient-medium",layout:"bar-balanced",opacity:100,outline:2,shadow:74,lineSpacing:116}}
    ]);
    setLyricLayers([
      {id:"core-motion-title",name:"Opening title",text:"CORE MOTION",x:50,y:12,fontSize:20,color:"#ffbd59",visible:true},
      {id:"core-motion-subtitle",name:"Subtitle",text:"TEN ORIGINAL STYLE FAMILIES",x:50,y:20,fontSize:11,color:"#fff7e6",visible:false},
      {id:"core-motion-credit",name:"Closing credit",text:"EVERY LINE HAS ITS OWN MOTION",x:50,y:91,fontSize:11,color:"#8de3d1",visible:true}
    ]);
    setAspectRatio("16:9");
    setFontFamily("Noto Sans Tamil");
    setFontSize(34);
    setTextColor("#fff7e6");
    setLyricPosition({x:50,y:66});
    setLyricAnimation("fade-medium");
    setTextEffect("glow-medium");
    setLyricLayout("center-balanced");
    setTextOpacity(100);
    setOutlineThickness(2);
    setShadowIntensity(76);
    setLetterSpacing(0);
    setLineSpacing(118);
    setAnimationSpeed(100);
    setAnimationDelay(45);
    setImageEffect("warm-film");
    setSelectedBackground("urban-0");
    setActiveTemplate("core-motion");
    setActiveTab("templates");
    setNotice("Core Motion applied. It uses the original 10 animation, effect and layout families across your lyric lines. Your uploads and lyrics are preserved.");
  };
  const permanentlyRemoveTemplate=(id:string)=>{if(!window.confirm("Permanently remove this template from this browser?"))return;setRemovedTemplates(v=>[...v,id]);if(activeTemplate===id)removeAppliedTemplate();setNotice("Template permanently removed from this browser.");};
  const importTemplateFile=async(file?:File)=>{if(!file)return;try{if(file.size>1048576)throw new Error("Template file must be under 1 MB.");const d=JSON.parse(await file.text()),raw=d.style??d;if(typeof d.name!=="string"||!d.name.trim()||!raw||typeof raw!=="object")throw new Error("JSON needs a name and style object.");const aa=new Set(ANIMATION_CATALOG.map(x=>x.value)),ee=new Set(EFFECT_CATALOG.map(x=>x.value)),ll=new Set(LAYOUT_CATALOG.map(x=>x.value));const style:LineStyle={fontFamily:typeof raw.fontFamily==="string"?raw.fontFamily:"Georgia",fontSize:Math.max(16,Math.min(140,Number(raw.fontSize)||42)),color:/^#[0-9a-f]{6}$/i.test(raw.color)?raw.color:"#ffffff",animation:aa.has(raw.animation)?raw.animation:"fade-medium",effect:ee.has(raw.effect)?raw.effect:"shadow-medium",layout:ll.has(raw.layout)?raw.layout:"center-balanced",opacity:100,outline:2,shadow:65,lineSpacing:120};const item={id:"custom-"+crypto.randomUUID(),name:d.name.trim().slice(0,60),style,background:/^#[0-9a-f]{6}$/i.test(d.background)?d.background:undefined,imageEffect:["warm-film","dreamy","vignette","noir","vintage","cyberpunk","cold","sunset","fade","high-contrast","matte","none"].includes(d.imageEffect)?d.imageEffect:undefined,aspectRatio:d.aspectRatio==="9:16"?"9:16" as const:"16:9" as const};setCustomTemplates(v=>[...v,item]);setNotice("Imported template: "+item.name);}catch(e){setNotice("Template import failed: "+(e instanceof Error?e.message:"Invalid JSON"));}};
  const applyCustomTemplate=(item:typeof customTemplates[number])=>{setLineStyles(Object.fromEntries((effectiveCues.length?effectiveCues:[{text:""}]).map((_,i)=>[i,{...item.style}])));setFontFamily(item.style.fontFamily??"Georgia");setFontSize(item.style.fontSize??42);setTextColor(item.style.color??"#ffffff");setLyricAnimation(item.style.animation??"fade-medium");setTextEffect(item.style.effect??"shadow-medium");setLyricLayout(item.style.layout??"center-balanced");setImageEffect(item.imageEffect??"none");setAspectRatio(item.aspectRatio??"16:9");setActiveTemplate(item.id);setNotice(item.name+" applied.");};
  const permanentlyRemoveCustomTemplate=(id:string)=>{if(!window.confirm("Permanently delete this imported template?"))return;setCustomTemplates(v=>v.filter(x=>x.id!==id));if(activeTemplate===id)removeAppliedTemplate();setNotice("Imported template permanently deleted.");};
  const motionThemeRecipes:Record<MotionTheme,{colors:string[];animations:string[];effects:string[];layouts:string[];background:string;imageEffect:ImageEffect}> = {
    cinematic:{colors:["#f5eee6","#d9b36c","#9ac7d8","#ffffff","#d7c6e8"],animations:["fade-medium","zoom-medium","slide-medium","blur-medium"],effects:["shadow-medium","glow-medium","gradient-medium","glass-medium"],layouts:["center-balanced","top-cinema","bottom-caption","frame-balanced"],background:"cinematic-0",imageEffect:"warm-film"},
    kinetic:{colors:["#ffffff","#ffbd59","#8de3d1","#ff8b6a","#b9d6ff"],animations:["bounce-medium","slide-medium","rotate-medium","flip-medium","wave-medium"],effects:["neon-medium","glow-medium","outline-medium","stroke-medium"],layouts:["stack-balanced","bar-balanced","circle-balanced","left-balanced","right-balanced"],background:"urban-0",imageEffect:"vignette"},
    pop:{colors:["#ffffff","#ff4fa3","#66e5ff","#ffe45c","#a88bff"],animations:["bounce-medium","zoom-medium","glitch-medium","wave-medium"],effects:["gradient-medium","neon-medium","karaoke-medium","glow-medium"],layouts:["bar-balanced","box-balanced","circle-balanced","stack-balanced"],background:"anime-0",imageEffect:"dreamy"},
    editorial:{colors:["#f4eee4","#d6b98c","#9fb7b2","#d6d9e5","#ffffff"],animations:["fade-medium","type-medium","slide-medium","blur-medium"],effects:["shadow-medium","metal-medium","glass-medium","stroke-medium"],layouts:["left-balanced","right-balanced","center-balanced","frame-balanced"],background:"dream-0",imageEffect:"warm-film"},
    ballad:{colors:["#fff8f0","#f0c4ce","#c6d8f0","#e6d7b8","#ffffff"],animations:["fade-medium","blur-medium","zoom-medium","wave-medium"],effects:["glow-medium","glass-medium","gradient-medium","shadow-medium"],layouts:["center-balanced","bottom-caption","top-cinema","circle-balanced"],background:"romance-0",imageEffect:"dreamy"},
    horror:{colors:["#f4eeee","#c92f45","#8e9aa8","#d7b8a0","#ffffff"],animations:["glitch-medium","blur-medium","rotate-medium","flip-medium"],effects:["shadow-medium","outline-medium","blur-medium","stroke-medium"],layouts:["frame-balanced","circle-balanced","left-balanced","stack-balanced"],background:"space-0",imageEffect:"vignette"}
  };
  const applyMotionVariation=(snapshot:MotionVariation)=>{setLineStyles(snapshot.lineStyles);setFontFamily(snapshot.fontFamily);setFontSize(snapshot.fontSize);setTextColor(snapshot.textColor);setLyricAnimation(snapshot.lyricAnimation);setTextEffect(snapshot.textEffect);setLyricLayout(snapshot.lyricLayout);setSelectedBackground(snapshot.selectedBackground);setImageEffect(snapshot.imageEffect);setMotionTheme(snapshot.theme);setActiveTemplate("jizura-motion");setNotice("JIZURA-inspired "+snapshot.theme+" variation applied.");};
  const createMotionVariation=()=>{if(activeTemplate!=="jizura-motion"&&!parsedCues.length&&!manualCues.length&&!plainLines.length)applyPulseTemplate();const recipe=motionThemeRecipes[motionTheme],count=Math.max(1,parsedCues.length,manualCues.length,plainLines.length,6);const pick=(items:string[])=>items[Math.floor(Math.random()*items.length)];const styles:Record<number,LineStyle>={};for(let i=0;i<count;i++)styles[i]={fontFamily:"Noto Sans Tamil",fontSize:Math.floor(29+Math.random()*9),color:pick(recipe.colors),animation:pick(recipe.animations),effect:pick(recipe.effects),layout:pick(recipe.layouts),opacity:100,outline:2,shadow:70+Math.floor(Math.random()*20),letterSpacing:Math.random()>.75?1:0,lineSpacing:112+Math.floor(Math.random()*12),animationSpeed:85+Math.floor(Math.random()*45),animationDelay:35+Math.floor(Math.random()*35),keyframeStartScale:90+Math.floor(Math.random()*8),keyframeEndScale:100+Math.floor(Math.random()*8),keyframeStartOpacity:0,keyframeEndOpacity:100};const first=styles[0];const snapshot:MotionVariation={theme:motionTheme,lineStyles:styles,fontFamily:"Noto Sans Tamil",fontSize:first.fontSize??34,textColor:first.color??"#ffffff",lyricAnimation:first.animation??"fade-medium",textEffect:first.effect??"glow-medium",lyricLayout:first.layout??"center-balanced",selectedBackground:recipe.background,imageEffect:recipe.imageEffect};const next=[...motionHistory.slice(0,motionHistoryIndex+1),snapshot].slice(-20);setMotionHistory(next);setMotionHistoryIndex(next.length-1);applyMotionVariation(snapshot);};
  const stepMotionVariation=(direction:-1|1)=>{const next=motionHistoryIndex+direction;if(next<0||next>=motionHistory.length)return;setMotionHistoryIndex(next);applyMotionVariation(motionHistory[next]);};
  const changeOneMotionPart=()=>{if(motionHistoryIndex<0){createMotionVariation();return;}const current=motionHistory[motionHistoryIndex],recipe=motionThemeRecipes[current.theme],nextStyles={...current.lineStyles};const pick=(items:string[])=>items[Math.floor(Math.random()*items.length)];Object.keys(nextStyles).forEach(key=>{const i=Number(key),old=nextStyles[i];if(motionPart==="animation")nextStyles[i]={...old,animation:pick(recipe.animations)};else if(motionPart==="effect")nextStyles[i]={...old,effect:pick(recipe.effects)};else if(motionPart==="layout")nextStyles[i]={...old,layout:pick(recipe.layouts)};else nextStyles[i]={...old,color:pick(recipe.colors)};});const next={...current,lineStyles:nextStyles};const history=[...motionHistory.slice(0,motionHistoryIndex+1),next].slice(-20);setMotionHistory(history);setMotionHistoryIndex(history.length-1);applyMotionVariation(next);setNotice("Changed only "+motionPart+" across lyric lines.");};
  const removeAppliedTemplate = () => {
    setActiveTemplate(null); setLyricLayers([]); setWordStyles({}); setWordCueTimes({}); setStylePresets([]); setImageEffect("none"); setLyricAnimation("fade-up");
    setFontFamily("Georgia"); setFontSize(42); setTextColor("#ffffff");
    setLyricPosition({ x: 50, y: 78 }); setAspectRatio("16:9");
    setLineStyles({}); setTextEffect("none"); setLyricLayout("center");
    setTextOpacity(100); setOutlineThickness(3); setShadowIntensity(65);
    setLetterSpacing(0); setLineSpacing(120); setAnimationSpeed(100); setAnimationDelay(70);
    setNotice("Template removed. Your song, images and lyrics are kept; template styling and sample layers were cleared.");
  };
  const cancelExport = () => {
    if (!exporting) return;
    cancelExportRef.current = true;
    if (exportFrameRef.current !== null) cancelAnimationFrame(exportFrameRef.current);
    audioRef.current?.pause();
    videoRef.current?.pause();
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
    setNotice("Export cancelled. Partial file discarded.");
  };
  const exportVideo = async () => {
    const canvas=exportCanvasRef.current;
    if(!canvas || exporting) return;
    if(!window.MediaRecorder || !canvas.captureStream){setNotice("Video export needs Chrome or Edge.");return;}
    const base=quality==="4K"?2160:(Number(quality.replace("p","")) || 1080);
    const w=aspectRatio==="16:9" ? Math.round(base*16/9) : base;
    const h=aspectRatio==="16:9" ? base : Math.round(base*16/9);
    canvas.width=w; canvas.height=h;
    const ctx=canvas.getContext("2d"); if(!ctx)return;
    const audio=audioRef.current, video=videoRef.current;
    if(!audio&&!video&&!activePreview){setNotice("Import audio or video before exporting.");return;}
    const mimeCandidates=exportFormat==="mp4" ? ["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4"] : ["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"];
    const mime=mimeCandidates.find(v=>MediaRecorder.isTypeSupported(v));
    if(!mime){setNotice(exportFormat.toUpperCase()+" export is not supported by this browser. Choose WebM or use a browser with MP4 MediaRecorder support.");return;}
    const fpsValue=Number(fps);
    const stream=canvas.captureStream(fpsValue);
    const capturedStreams:MediaStream[]=[];
    const addAudioTracks=(element:HTMLMediaElement|null)=>{
      if(!element)return;
      const source=element as HTMLMediaElement & {captureStream?:()=>MediaStream;mozCaptureStream?:()=>MediaStream};
      const captured=source.captureStream?.() ?? source.mozCaptureStream?.();
      if(captured){capturedStreams.push(captured);captured.getAudioTracks().forEach(track=>stream.addTrack(track));}
    };
    if(audio)addAudioTracks(audio);
    else if(video && !muteVideoAudio)addAudioTracks(video);
    const chunks:BlobPart[]=[];
    const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:Math.min(150,Number(bitrate))*1000000});
    recorderRef.current=recorder;
    const total=audio?.duration||video?.duration||duration;
    if(!Number.isFinite(total)||total<=0){stream.getTracks().forEach(t=>t.stop());setNotice("Wait for media duration to load.");return;}
    const expectedFrames=Math.max(1,Math.ceil(total*fpsValue));
    setExportFrames(0);setExportTotalFrames(expectedFrames);
    const draw=()=>{
      const t=audio?.currentTime??video?.currentTime??0;
      const bgPreset=BACKGROUND_CATALOG.find(item=>item.id===selectedBackground)??BACKGROUND_CATALOG[0]; const bgGradient=ctx.createLinearGradient(0,0,w,h); bgGradient.addColorStop(0,bgPreset.colors[0]); bgGradient.addColorStop(.52,bgPreset.colors[1]); bgGradient.addColorStop(1,bgPreset.colors[2]); ctx.fillStyle=bgGradient;ctx.fillRect(0,0,w,h);
      if(video&&video.readyState>=2&&video.videoWidth){
        ctx.save();ctx.filter=getImageEffectFilter(imageEffect);
        const z=Math.max(w/video.videoWidth,h/video.videoHeight),dw=video.videoWidth*z,dh=video.videoHeight*z;
        ctx.drawImage(video,(w-dw)/2,(h-dh)/2,dw,dh);ctx.restore();
      } else {
        const stills=assets.filter(asset=>asset.kind==="image");
        const totalClipTime=stills.reduce((sum,still)=>sum+(imageDurations[still.id]??8),0);
        const sequenceTime=totalClipTime>0?t%totalClipTime:0; let elapsed=0; let currentStill=stills[0]; let currentClipLength=8;
        for(const still of stills){const clipLength=imageDurations[still.id]??8;if(sequenceTime>=elapsed&&sequenceTime<elapsed+clipLength){currentStill=still;currentClipLength=clipLength;break;}elapsed+=clipLength;}
        const img=currentStill?imageCacheRef.current[currentStill.id]:null;
        if(img?.complete&&img.naturalWidth){ctx.save();ctx.filter=getImageEffectFilter(imageEffect);const progress=Math.max(0,Math.min(1,(sequenceTime-elapsed)/currentClipLength));const z=Math.max(w/img.naturalWidth,h/img.naturalHeight)*(1+progress*0.07);const dw=img.naturalWidth*z,dh=img.naturalHeight*z;ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);ctx.restore();}
      }
      const bgOverlay=ctx.createLinearGradient(0,0,w,h); bgOverlay.addColorStop(0,bgPreset.colors[0]+"22"); bgOverlay.addColorStop(.52,bgPreset.colors[1]+"18"); bgOverlay.addColorStop(1,bgPreset.colors[2]+"22"); ctx.fillStyle=bgOverlay;ctx.fillRect(0,0,w,h);
      if(imageEffect==="warm-film"||imageEffect==="vintage"||imageEffect==="sunset"){ctx.fillStyle="rgba(197,126,62,0.12)";ctx.fillRect(0,0,w,h);} else if(imageEffect==="dreamy"){ctx.fillStyle="rgba(255,220,170,0.12)";ctx.fillRect(0,0,w,h);const glow=ctx.createRadialGradient(w*.5,h*.35,0,w*.5,h*.35,w*.72);glow.addColorStop(0,"rgba(255,232,190,0.13)");glow.addColorStop(1,"rgba(20,12,30,0.18)");ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);} else if(imageEffect==="vignette"||imageEffect==="noir"){const vg=ctx.createRadialGradient(w*.5,h*.48,w*.12,w*.5,h*.48,w*.78);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,"+(imageEffect==="noir"?"0.62":"0.52")+")");ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);} else if(imageEffect==="cyberpunk"){ctx.fillStyle="rgba(30,70,255,0.12)";ctx.fillRect(0,0,w,h);}
      const cue=[...effectiveCues].reverse().find(x=>t>=x.time&&(x.end===undefined||t<=x.end));
      const cueIndex=effectiveCues.findIndex(x=>x===cue);const cueStyle=lineStyles[cueIndex]??{};
      const drawFontFamily=cueStyle.fontFamily??fontFamily;const drawFontSize=cueStyle.fontSize??fontSize;const drawColor=cueStyle.color??textColor;
      const drawAnimation=cueStyle.animation??lyricAnimation;const drawEffect=cueStyle.effect??textEffect;const drawLayout=cueStyle.layout??lyricLayout;const layoutBase=drawLayout.split("-")[0];const layoutVariant=drawLayout.split("-")[1]??"balanced";
      const drawOpacity=(cueStyle.opacity??textOpacity)/100;const keyProgress=cue?Math.max(0,Math.min(1,(t-cue.time)/Math.max(.25,(cue.end??effectiveCues[cueIndex+1]?.time??cue.time+3)-cue.time))):1;const keyScale=((cueStyle.keyframeStartScale??92)+((cueStyle.keyframeEndScale??100)-(cueStyle.keyframeStartScale??92))*keyProgress)/100;const keyOpacity=((cueStyle.keyframeStartOpacity??0)+((cueStyle.keyframeEndOpacity??100)-(cueStyle.keyframeStartOpacity??0))*keyProgress)/100;const drawOutline=cueStyle.outline??outlineThickness;const drawShadow=(cueStyle.shadow??shadowIntensity)/100;
      const drawLetterSpacing=cueStyle.letterSpacing??letterSpacing;const drawLineSpacing=cueStyle.lineSpacing??lineSpacing;
      const drawSpeed=cueStyle.animationSpeed??animationSpeed;const drawDelay=(cueStyle.animationDelay??animationDelay)/1000;
      const lyric=cue?.text??(effectiveCues.length?"":plainLines[0]??"");
      if(lyric){
        const cueStart=cue?.time??t; const phase=Math.min(1,Math.max(0,(t-cueStart)/0.45));
        ctx.save();
        if(activeTemplate==="future-showcase"){ctx.beginPath();ctx.rect(w*.08,h*.48,w*.84,h*.38);ctx.clip();}
        if(drawAnimation.startsWith("fade")){ctx.globalAlpha=phase;ctx.translate(0,(1-phase)*h*0.035);}
        else if(drawAnimation.startsWith("zoom")||drawAnimation.startsWith("bounce")){const scale=0.82+0.18*Math.min(1,phase*1.5);ctx.translate(w/2,activeTemplate==="future-showcase"?h*(lyricPosition.y/100):h*.82);ctx.scale(scale,scale);ctx.translate(-w/2,activeTemplate==="future-showcase"?-h*(lyricPosition.y/100):-h*.82);}else if(drawAnimation.startsWith("rotate")){ctx.translate(w/2,activeTemplate==="future-showcase"?h*(lyricPosition.y/100):h*.82);ctx.rotate((1-phase)*-.22);ctx.translate(-w/2,activeTemplate==="future-showcase"?-h*(lyricPosition.y/100):-h*.82);ctx.globalAlpha=phase;}else if(drawAnimation.startsWith("flip")){ctx.translate(w/2,activeTemplate==="future-showcase"?h*(lyricPosition.y/100):h*.82);ctx.scale(1,Math.max(.08,phase));ctx.translate(-w/2,activeTemplate==="future-showcase"?-h*(lyricPosition.y/100):-h*.82);ctx.globalAlpha=phase;}else if(drawAnimation.startsWith("glitch")){ctx.translate(Math.sin(t*44)*w*.006,Math.cos(t*37)*h*.004);ctx.globalAlpha=phase;}
        else if(drawAnimation.startsWith("slide")){ctx.globalAlpha=phase;ctx.translate((drawAnimation==="slide-left"?1:-1)*((drawAnimation==="slide-up"||drawAnimation==="slide-down")?0:(1-phase)*w*.12),(drawAnimation==="slide-up"?1:drawAnimation==="slide-down"?-1:0)*(1-phase)*h*.08);}
        else if(drawAnimation.startsWith("glow")){ctx.globalAlpha=0.88+Math.sin(t*3)*0.12;} else if(drawAnimation.startsWith("blur")){ctx.globalAlpha=phase;} else {ctx.globalAlpha=1;}
        let fontPx=Math.round((cueStyle.fontSize??fontSize)*h/(aspectRatio==="16:9"?720:1280));
        ctx.font="bold "+fontPx+"px "+drawFontFamily;
        const widthCap=w*.84; while(fontPx>16&&Math.max(...lyric.split(/\s+/).map(word=>ctx.measureText(word).width))>widthCap){fontPx-=1;ctx.font="bold "+fontPx+"px "+drawFontFamily;}
        ctx.textAlign=drawLayout.startsWith("left")?"left":drawLayout.startsWith("right")?"right":"center";ctx.textBaseline="middle";
        ctx.globalAlpha*=drawOpacity*keyOpacity;ctx.translate(w/2,activeTemplate==="future-showcase"?h*(lyricPosition.y/100):h*.82);ctx.scale(keyScale,keyScale);ctx.translate(-w/2,activeTemplate==="future-showcase"?-h*(lyricPosition.y/100):-h*.82);ctx.shadowColor=drawEffect.startsWith("neon")||drawEffect.startsWith("glow")?"#69dfff":drawEffect.startsWith("metal")||drawEffect==="gold"?"#b97922":"rgba(0,0,0,"+drawShadow+")";ctx.shadowBlur=drawEffect.startsWith("neon")||drawEffect.startsWith("glow")?fontPx*.45:drawEffect.startsWith("glow")?fontPx*.3:fontPx*.12*drawShadow;ctx.shadowOffsetX=drawEffect.startsWith("shadow")?fontPx*.09:2;ctx.shadowOffsetY=drawEffect.startsWith("shadow")?fontPx*.09:3;ctx.lineWidth=drawOutline;ctx.strokeStyle=drawEffect.startsWith("outline")||drawEffect.startsWith("stroke")?"#fff":"rgba(0,0,0,.9)";ctx.fillStyle=drawEffect.startsWith("metal")||drawEffect==="gold"?"#ffd36f":drawColor;
        const maxWidth=w*.86;const words=lyric.split(/\s+/);const tokens=drawAnimation.startsWith("letter")||drawAnimation.startsWith("type")?Array.from(lyric):words;
        if(drawAnimation.startsWith("kinetic")||drawAnimation.startsWith("letter")||drawAnimation.startsWith("type")||drawAnimation.startsWith("wave")||words.some((_,i)=>Boolean(wordStyles[cueIndex+"-"+i]))){
          const gap=drawAnimation.startsWith("letter")||drawAnimation.startsWith("type")?0:fontPx*.16;const sizes=tokens.map((word,i)=>{const ws=wordStyles[cueIndex+"-"+i]??{};ctx.font=(ws.fontWeight??(i%4===1?600:700))+" "+Math.round(fontPx*(ws.fontSize??100)/100*(i%4===1?1.12:1))+"px "+(i%4===1?"Georgia":drawFontFamily);return ctx.measureText(word).width;});
          const totalWidth=sizes.reduce((a,b)=>a+b,0)+gap*(tokens.length-1)+drawLetterSpacing*Math.max(0,tokens.length-1);let x=(w-totalWidth)/2;
          if(totalWidth>maxWidth){ctx.translate(w/2,0);ctx.scale(maxWidth/totalWidth,1);ctx.translate(-w/2,0);}
          tokens.forEach((word,i)=>{const delay=i*(drawAnimation.startsWith("letter")?.035:drawAnimation.startsWith("type")?.055:drawAnimation.startsWith("wave")?.06:drawDelay);const p=Math.max(0,Math.min(1,(t-(cue?.time??t)-delay)/(0.22*100/drawSpeed)));if(p<=0)return;ctx.save();ctx.globalAlpha=p;const cx=x+sizes[i]/2;const cy=h*.57+(drawAnimation.startsWith("wave")?Math.sin(t*4+i*.7)*fontPx*.32:Math.sin(i*1.7)*fontPx*.12)+(1-p)*fontPx*.45;ctx.translate(cx,cy);ctx.rotate((1-p)*(i%2===0?-.16:.16));ctx.scale(.72+.28*p,.72+.28*p);const ws=wordStyles[cueIndex+"-"+i]??{};ctx.font=(ws.fontWeight??(i%4===1?600:700))+" "+Math.round(fontPx*(ws.fontSize??100)/100*(i%4===1?1.12:1))+"px "+(i%4===1?"Georgia":drawFontFamily);ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=Math.max(2,h/260);ctx.strokeText(word,0,0);ctx.fillStyle=ws.color??(drawEffect.startsWith("metal")||drawEffect==="gold"?"#ffd36f":drawEffect.startsWith("gradient")?ctx.createLinearGradient(0,-fontPx/2,0,fontPx/2):drawEffect.startsWith("karaoke")&&i<=Math.floor((t-(cue?.time??t))*5)?"#ffe16b":(drawAnimation.startsWith("kinetic")&&i%4===1)?"#ffd36f":drawColor);if(drawEffect.startsWith("gradient")&&ctx.fillStyle instanceof CanvasGradient){ctx.fillStyle.addColorStop(0,"#fff5d6");ctx.fillStyle.addColorStop(1,"#e5a33c");}ctx.fillText(word,0,0);ctx.restore();x+=sizes[i]+gap+drawLetterSpacing;});
        }else{
          const lines:string[]=[];let line="";(drawLayout.startsWith("stack")?words:words).forEach(word=>{const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;});if(line)lines.push(line);const lineHeight=fontPx*drawLineSpacing/100;let karaokeWordCursor=0;lines.forEach((part,i)=>{const y=(layoutBase==="top"?h*.16:layoutBase==="bottom"?h*.82:activeTemplate==="future-showcase"?h*(lyricPosition.y/100):h*.82)+(i-(lines.length-1)/2)*lineHeight;const x=layoutBase==="left"?w*.08:layoutBase==="right"?w*.92:w/2;if(layoutBase==="bar"){ctx.fillStyle="rgba(255,190,70,.25)";ctx.fillRect(w*.08,y-fontPx*.7,w*.84,fontPx*1.4);}if(layoutBase==="box"){ctx.fillStyle="rgba(4,9,20,.68)";ctx.beginPath();ctx.roundRect(w*.08,y-fontPx*.78,w*.84,fontPx*1.55,Math.max(8,fontPx*.16));ctx.fill();ctx.strokeStyle="#ffffff77";ctx.lineWidth=2;ctx.stroke();}if(layoutBase==="frame"||layoutBase==="circle"){ctx.beginPath();if(drawLayout.startsWith("circle"))ctx.ellipse(w/2,y,fontPx*2,fontPx*.85,0,0,Math.PI*2);else ctx.roundRect(x-maxWidth*.28,y-fontPx*.72,maxWidth*.56,fontPx*1.4,4);ctx.strokeStyle=drawColor;ctx.lineWidth=Math.max(2,fontPx*.035);ctx.stroke();}ctx.strokeText(part,x,y,maxWidth);if(drawEffect.startsWith("gradient")){const g=ctx.createLinearGradient(0,y-fontPx/2,0,y+fontPx/2);g.addColorStop(0,"#fff5d6");g.addColorStop(1,"#e5a33c");ctx.fillStyle=g;}ctx.fillText(part,x,y,maxWidth);if(drawEffect.startsWith("karaoke")&&cue){const partWords=part.split(/\s+/);const cueEnd=cue.end??effectiveCues[cueIndex+1]?.time??(cueStart+3);const progress=Math.max(0,Math.min(.999,(t-cueStart)/Math.max(.25,cueEnd-cueStart)));const active=wordCueTimes[cueIndex]?.length ? wordCueTimes[cueIndex].filter(wordTime=>t>=wordTime).length-1 : Math.floor(progress*Math.max(1,words.length));const local=active-karaokeWordCursor;if(local>=0&&local<partWords.length){const prefix=partWords.slice(0,local).join(" ");const prefixWidth=prefix?ctx.measureText(prefix+" ").width:0;const fullWidth=ctx.measureText(part).width;const startX=ctx.textAlign==="left"?x:ctx.textAlign==="right"?x-fullWidth:x-fullWidth/2;ctx.save();ctx.textAlign="left";ctx.fillStyle="#ffe16b";ctx.shadowColor="#ffbf32";ctx.shadowBlur=fontPx*.32;ctx.fillText(partWords[local],startX+prefixWidth,y);ctx.restore();}karaokeWordCursor+=partWords.length;}if(drawEffect.startsWith("glass")||drawEffect==="reflection"){ctx.save();ctx.globalAlpha*=.18;ctx.translate(0,y*2+fontPx*.25);ctx.scale(1,-.45);ctx.fillText(part,x,y,maxWidth);ctx.restore();}});
        }
        ctx.restore();
      }
      lyricLayers.filter(layer=>layer.visible&&layer.text.trim()).forEach(layer=>{ctx.save();ctx.globalAlpha=.96;ctx.font="bold "+Math.round(layer.fontSize*h/(aspectRatio==="16:9"?720:1280))+"px "+fontFamily;ctx.textAlign="center";ctx.textBaseline="middle";ctx.shadowColor="#000";ctx.shadowBlur=12;ctx.fillStyle=layer.color;ctx.fillText(layer.text,w*layer.x/100,h*layer.y/100,w*.9);ctx.restore();});
    };
    try{
      await document.fonts.ready;
      cancelExportRef.current=false;
      if(video)video.muted=Boolean(audio)||muteVideoAudio;
      if(audio){audio.currentTime=0;await audio.play();}
      if(video){video.currentTime=0;await video.play();}
      setExporting(true);
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onstop=()=>{
        audio?.pause();video?.pause();
        const cancelled=cancelExportRef.current;
        if(!cancelled){
          const blob=new Blob(chunks,{type:mime}),url=URL.createObjectURL(blob),a=document.createElement("a");
          a.href=url;a.download="ultra-lyrics-studio."+(mime.startsWith("video/mp4")?"mp4":"webm");a.click();
          window.setTimeout(()=>URL.revokeObjectURL(url),60000);
          setExportFrames(expectedFrames);
          setNotice("Export complete: "+expectedFrames+"/"+expectedFrames+" frames · "+aspectRatio+" · "+quality+" · "+fps+" fps · target "+bitrate+" Mbps.");
        }else setNotice("Export cancelled. No partial file was saved.");
        stream.getTracks().forEach(t=>t.stop());
        capturedStreams.forEach(mediaStream=>mediaStream.getTracks().forEach(t=>t.stop()));
        recorderRef.current=null;exportFrameRef.current=null;setExporting(false);
        if(video)video.muted=Boolean(selectedAudio)||muteVideoAudio;
      };
      recorder.onerror=()=>{
        audio?.pause();video?.pause();stream.getTracks().forEach(t=>t.stop());
        capturedStreams.forEach(mediaStream=>mediaStream.getTracks().forEach(t=>t.stop()));
        recorderRef.current=null;setExporting(false);setNotice("Export failed. Try lower settings.");
        if(video)video.muted=Boolean(selectedAudio);
      };
      recorder.start(500);
      let lastProgressFrame=-1;
      const tick=()=>{
        if(cancelExportRef.current)return;
        if(audio && video && video.readyState>=1 && Math.abs(video.currentTime-audio.currentTime)>0.3){try{video.currentTime=audio.currentTime;}catch{}}
        draw();
        const t=audio?.currentTime??video?.currentTime??0;
        const frame=Math.min(expectedFrames,Math.floor(t*fpsValue));
        if(frame!==lastProgressFrame){lastProgressFrame=frame;setExportFrames(frame);}
        if((audio ? audio.ended : (video?.ended || t>=total))){setExportFrames(expectedFrames);if(recorder.state!=="inactive")recorder.stop();}
        else exportFrameRef.current=requestAnimationFrame(tick);
      };
      exportFrameRef.current=requestAnimationFrame(tick);
    }catch(e){
      stream.getTracks().forEach(t=>t.stop());capturedStreams.forEach(mediaStream=>mediaStream.getTracks().forEach(t=>t.stop()));
      recorderRef.current=null;setExporting(false);
      if(video)video.muted=Boolean(selectedAudio);
      setNotice("Export failed: "+(e instanceof Error?e.message:"media error"));
    }
  };
  const renderPreviewWords = () => { const words=selectedAnimation.startsWith("letter")?Array.from(previewLyric):previewLyric.split(/\s+/); const motion=selectedAnimation.startsWith("kinetic")||selectedAnimation.startsWith("letter")||selectedAnimation.startsWith("type")||selectedAnimation.startsWith("wave"); return <span className="kinetic-lyric-line">{words.map((word,index)=>{const wordStyle=wordStyles[activeCueIndex+"-"+index]??{};return <span key={activeCueIndex+"-"+index} className={motion?"kinetic-word":"lyric-word"} style={{animationDelay:(index*(selectedAnimation.startsWith("letter")?35:selectedAnimationDelay))+"ms",animationDuration:(.62*100/selectedAnimationSpeed)+"s",color:wordStyle.color??(index===activeWordIndex?"#ffe16b":undefined),fontSize:wordStyle.fontSize?wordStyle.fontSize+"%":undefined,fontWeight:wordStyle.fontWeight??undefined,textShadow:index===activeWordIndex?"0 0 10px #ffd54a,0 0 22px #ffb300":undefined}}>{word}{selectedAnimation.startsWith("letter")?"":" "}</span>})}</span>; };
  const renderPreview = () => {
    if (activePreview?.kind === "video") return <video ref={videoRef} style={{filter:getImageEffectFilter(imageEffect)}} className="preview-media" src={activePreview.url} playsInline preload="metadata" muted={Boolean(selectedAudio) || muteVideoAudio} onLoadedMetadata={(e) => { if (!selectedAudio) setDuration(e.currentTarget.duration || 0); }} onTimeUpdate={(e) => { if (!selectedAudio) setCurrentTime(e.currentTarget.currentTime); }} onPlay={() => { if (!selectedAudio) setPlaying(true); }} onPause={() => { if (!selectedAudio) setPlaying(false); }} onEnded={() => { if (selectedAudio) audioRef.current?.pause(); setPlaying(false); }} onError={() => { setPlaying(false); setNotice("MP4 decode failed in Chrome. Try MP4 with H.264 video and AAC audio."); }} />;
    if (activePreview?.kind === "image") return <img key={activeTemplate ? activePreview.id : undefined} className={"preview-media " + (activeTemplate ? "template-image template-image-" + imageEffect : "")} style={{filter:getImageEffectFilter(imageEffect)}} src={activePreview.url} alt={activePreview.file.name} />;
    return <div className="preview-placeholder" style={{background:BACKGROUND_CATALOG.find(item=>item.id===selectedBackground)?.css??BACKGROUND_CATALOG[0].css}}><div className="preview-orb"><AudioLines size={30}/></div><span>YOUR CANVAS</span><small>Upload images or video to preview your scene</small></div>;
  };

  return (
    <div className={"app-shell "+(performanceMode?"performance-mode":"")}>
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><WandSparkles size={18}/></span><span>ULTRA <b>LYRICS</b><small>STUDIO</small></span></a>
        <div className="topbar-center"><span className="status-dot"/> Untitled project <ChevronDown size={14}/><span className="saved-label">Local project</span></div>
        <div className="top-actions">
          <div className="mobile-workspace-switch"><button className={mobileWorkspace === "editor" ? "active" : ""} onClick={() => setMobileWorkspace("editor")}>Editor</button><button className={mobileWorkspace === "inspector" ? "active" : ""} onClick={() => setMobileWorkspace("inspector")}>Inspector</button></div>
          <div className="mode-switch"><button className={mode === "simple" ? "active" : ""} onClick={() => setMode("simple")}>Simple</button><button className={mode === "advanced" ? "active" : ""} onClick={() => setMode("advanced")}>Advanced</button></div>
          <button className="export-button" onClick={() => setExportOpen(true)}><Download size={15}/> Export</button>
        </div>
      </header>

      <main className="studio">
        <section className="center-panel">
          <div className="canvas-toolbar"><div><span className="eyebrow">LIVE PREVIEW</span><b>Scene preview</b></div><div className="canvas-tools"><select className="ratio-select" aria-label="Preview aspect ratio" value={aspectRatio} onChange={e=>setAspectRatio(e.target.value as "16:9"|"9:16")}><option value="16:9">16:9</option><option value="9:16">9:16</option></select><span className="preview-quality">PREVIEW</span></div></div>
          <div className="preview-stage"><div className="preview-frame" style={{aspectRatio:aspectRatio==="16:9"?"16 / 9":"9 / 16",width:aspectRatio==="16:9"?"min(100%, 920px)":"auto",height:aspectRatio==="9:16"?"100%":"auto"}}>{renderPreview()}<div className="background-style-overlay" style={{background:BACKGROUND_CATALOG.find(item=>item.id===selectedBackground)?.css??BACKGROUND_CATALOG[0].css}}/><div key={activeCueIndex + "-" + selectedAnimation} className={"lyric-overlay " + (activeTemplate === "future-showcase" ? "future-frame-lyric " : "") + "lyric-anim-" + selectedAnimation + " lyric-effect-" + selectedTextEffect + " lyric-layout-" + selectedLayout + (lyricSelected ? " lyric-selected" : "")} style={{fontFamily:selectedFontFamily,fontSize:activeTemplate === "future-showcase" ? Math.min(selectedFontSize,34) : selectedFontSize,color:selectedTextColor,left:lyricPosition.x+"%",top:lyricPosition.y+"%",bottom:"auto",right:"auto",width:"86%",transform:"translate(-50%,-50%)",cursor:"grab",pointerEvents:"auto",opacity:selectedOpacity/100*keyframeOpacity,scale:keyframeScale,letterSpacing:selectedLetterSpacing+"px",lineHeight:selectedLineSpacing/100,textAlign:selectedLayout==="left"?"left":selectedLayout==="right"?"right":"center",textShadow:selectedTextEffect==="neon"?"0 0 8px #65eaff,0 0 24px #65eaff":selectedTextEffect==="soft-glow"?"0 0 16px currentColor":selectedTextEffect==="shadow-3d"?"3px 4px 0 #111,6px 7px 0 #000":selectedTextEffect==="double-shadow"?"2px 2px 0 #000,0 0 12px #000":"0 3px 12px #000",WebkitTextStroke:selectedTextEffect==="outline"?selectedOutline+"px #111":"0px transparent",background:selectedLayout==="highlight-bar"?"rgba(255,194,66,.28)":selectedLayout==="rounded-box"?"rgba(0,0,0,.48)":"transparent",borderRadius:selectedLayout==="rounded-box"?"14px":selectedLayout==="circle"?"50%":"0",padding:["highlight-bar","rounded-box","circle"].includes(selectedLayout)?"10px 18px":"2px 4px",textDecoration:selectedLayout==="underline"?"underline":"none",...getLayoutPreviewStyle(selectedLayout),...getEffectPreviewStyle(selectedTextEffect,selectedOutline),...getAnimationPreviewStyle(selectedAnimation)}} onClick={()=>setLyricSelected(true)} onPointerDown={e=>{setLyricSelected(true);e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(e.buttons!==1)return;const r=e.currentTarget.parentElement?.getBoundingClientRect();if(!r)return;setLyricPosition({x:Math.max(8,Math.min(92,(e.clientX-r.left)/r.width*100)),y:Math.max(activeTemplate==="future-showcase"?48:5,Math.min(activeTemplate==="future-showcase"?86:95,(e.clientY-r.top)/r.height*100))});}}>{previewLyric ? renderPreviewWords() : "Select lyric layer"}</div>{lyricLayers.filter(layer=>layer.visible&&layer.text.trim()).map(layer=><div key={layer.id} className="extra-lyric-layer" style={{left:layer.x+"%",top:layer.y+"%",fontSize:layer.fontSize,color:layer.color}}>{layer.text}</div>)}</div></div>
          <div className="transport">
            <button className="play-button" onClick={handlePlay}>{playing ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}</button>
            <span className="timecode">{timeLabel(currentTime)}</span>
            <input aria-label="Seek audio" className="seek-slider" type="range" min="0" max={Math.max(duration, 0.1)} step="0.01" value={Math.min(currentTime, duration || 0)} onChange={(e) => seek(Number(e.target.value))}/>
            <span className="timecode">{timeLabel(duration)}</span>
            <Volume2 size={14}/><input aria-label="Playback volume" className="volume-slider" type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => setVolume(Number(e.target.value))}/>
          </div>
          <div className="timeline">
            <div className="timeline-head"><b><AudioLines size={15}/> Timeline</b><span>{timeLabel(currentTime)}</span><span className="timeline-hint">{cues.length} timed cues</span><label className="timeline-zoom">Zoom <input type="range" min="1" max="3" step=".25" value={timelineZoom} onChange={e=>setTimelineZoom(Number(e.target.value))}/></label></div>
            {["Images / Video","Lyrics","Audio"].map((track, i) => <div className="track-row" key={track}><span className="track-label">{track}</span><div className="track-lane" style={{minWidth:(timelineZoom*100)+"%"}}>
              {i === 0 && imageAssets.length > 0 ? imageAssets.map((a) => <button className="clip image-clip" key={a.id} style={{minWidth:Math.max(90,(imageDurations[a.id]??5)*18)+"px"}} onClick={() => setSelectedAsset(a.id)}>{a.file.name} · {imageDurations[a.id]??5}s</button>) :
               i === 1 && cues.length > 0 ? cues.map((cue, index) => <button className="clip lyric-clip" key={index} title={cue.text} onClick={() => seek(cue.time)}>{timeLabel(cue.time)} · {cue.text}</button>) :
               i === 1 && lineCount ? <span className="lane-placeholder">{lineCount} untimed lines · play song and tap sync</span> :
               i === 2 && selectedAudio ? <div className="waveform-track" title="Decoded audio waveform with estimated beat peaks" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();seek(Math.max(0,Math.min(duration,(e.clientX-r.left)/r.width*duration)));}}><span className="waveform-name">{selectedAudio.file.name}</span><div className="waveform-bars">{waveformBars.map((height,index)=><i key={index} style={{height:Math.max(3,height*28)+"px"}}/>)}{beatMarkers.map((time,index)=><i className="beat-marker" key={"beat"+index} style={{left:(duration ? time/duration*100 : 0)+"%"}} title={"Beat peak "+timeLabel(time)}/>)}<i className="wave-playhead" style={{left:(duration?currentTime/duration*100:0)+"%"}}/></div></div> :
               <span className="lane-placeholder">Add {track.toLowerCase()}</span>}
            </div></div>)}
          </div>
        </section>

        <aside className={"left-panel " + (mobileWorkspace === "editor" ? "" : "mobile-hidden")}>
          <div className="panel-heading"><div><span className="eyebrow">PROJECT WORKSPACE</span><h2>Editor</h2></div><button className="icon-button" title="Project folder"><FolderOpen size={16}/></button></div>
          <nav className="side-tabs">
            <button className={activeTab === "media" ? "active" : ""} onClick={() => setActiveTab("media")}><Layers3 size={15}/> Media</button>
            <button className={activeTab === "lyrics" ? "active" : ""} onClick={() => setActiveTab("lyrics")}><Subtitles size={15}/> Lyrics</button>
            <button className={activeTab === "fonts" ? "active" : ""} onClick={() => setActiveTab("fonts")}><Type size={15}/> Fonts</button>
            <button className={activeTab === "templates" ? "active" : ""} onClick={() => setActiveTab("templates")}><Clapperboard size={15}/> Templates</button>
            <button className={activeTab === "effects" ? "active" : ""} onClick={() => setActiveTab("effects")}><Sparkles size={15}/> Effects</button>
          </nav>
          {activeTab === "media" && <section className="panel-content">
            <div className="section-title"><span>MEDIA LIBRARY</span><span className="count">{assets.length} files</span></div>
            <div className="upload-grid">
              <label className="upload-tile"><ImagePlus size={18}/><b>Images</b><small>Multiple files</small><input type="file" accept="image/*" multiple onChange={(e) => addFiles(e.target.files, "image")}/></label>
              <label className="upload-tile"><Film size={18}/><b>Video</b><small>MP4 / video</small><input type="file" accept="video/*" multiple onChange={(e) => addFiles(e.target.files, "video")}/></label>
              <label className="upload-tile"><Music2 size={18}/><b>Audio</b><small>MP3 / WAV</small><input type="file" accept="audio/*" multiple onChange={(e) => addFiles(e.target.files, "audio")}/></label>
              <label className="upload-tile"><Subtitles size={18}/><b>Lyrics file</b><small>LRC / SRT / TXT</small><input type="file" accept=".lrc,.srt,.txt" multiple onChange={(e) => addFiles(e.target.files, "subtitle")}/></label>
            </div>
            {activePreview?.kind === "video" && <div className="video-edit-tools"><div className="section-title"><span>VIDEO EDITING</span><span className="count">SOURCE AUDIO</span></div><label className="export-check"><input type="checkbox" checked={muteVideoAudio || Boolean(selectedAudio)} onChange={e=>setMuteVideoAudio(e.target.checked)} disabled={Boolean(selectedAudio)}/> Mute original video audio{selectedAudio ? " (separate soundtrack active)" : ""}</label><small className="muted-copy">Audio controls apply to the selected source video during preview and export.</small></div>}<div className="asset-list">{assets.map((asset) => <div className={selectedAsset === asset.id || selectedAudioId === asset.id ? "asset-row selected" : "asset-row"} key={asset.id} onClick={() => asset.kind === "audio" ? setSelectedAudioId(asset.id) : setSelectedAsset(asset.id)}>
              <span className="asset-icon">{asset.kind === "audio" ? <Music2 size={14}/> : asset.kind === "font" ? <Type size={14}/> : asset.kind === "subtitle" ? <Subtitles size={14}/> : asset.kind === "video" ? <Film size={14}/> : <ImagePlus size={14}/>}</span>
              <span className="asset-name">{asset.file.name}<small>{(asset.file.size / 1024 / 1024).toFixed(1)} MB · {asset.kind}</small>{asset.kind==="image" && <span className="image-duration-control"><small>Clip length · {imageDurations[asset.id]??5}s</small><input aria-label={"Duration for "+asset.file.name} type="range" min="1" max="120" step="0.5" value={imageDurations[asset.id]??5} onClick={e=>e.stopPropagation()} onChange={e=>setImageDurations(v=>({...v,[asset.id]:Number(e.target.value)}))}/></span>}</span>
              {asset.kind === "audio" && <button className="mini-action" onClick={(e) => {e.stopPropagation();setSelectedAudioId(asset.id);}}>Use</button>}
              <button className="remove-button" title="Remove asset" onClick={(e) => {e.stopPropagation();removeAsset(asset.id);}}><X size={14}/></button>
            </div>)}</div>
          </section>}
          {activeTab === "lyrics" && <section className="panel-content">
            <div className="section-title"><span>LYRICS EDITOR</span><span className="count">{lineCount} lines</span></div>
            <div className="inline-actions"><label className="small-upload"><Upload size={14}/> Import LRC / SRT / TXT<input type="file" accept=".lrc,.srt,.txt" onChange={(e) => addFiles(e.target.files, "subtitle")}/></label><button className="text-button" onClick={() => {setLyrics("");setManualCues([]);setSyncIndex(0);}}>Clear</button></div>
            <textarea className="lyrics-input" value={lyrics} onChange={(e) => {setLyrics(e.target.value);setManualCues([]);setSyncIndex(0);}} placeholder="One lyric line per row. Import LRC/SRT for automatic timing."/>
            <div className="sync-panel"><div><b>{parsedCues.length ? parsedCues.length + " timestamped cues detected" : manualCues.length + " lines synced manually"}</b><small>{parsedCues.length ? "Timestamps are hidden in the preview." : "Play the song and tap Sync at the start of each line."}</small></div><button className="sync-button" onClick={tapSync}>TAP TO SYNC</button></div>
            <div className="lyric-timing-tools"><button className="text-button" onClick={autoTimeLyrics}>Auto-time all lines</button><button className="text-button" onClick={autoTimeWords}>Audio-assisted word timing</button><label className="beat-snap-toggle"><input type="checkbox" checked={snapToBeat} onChange={e=>setSnapToBeat(e.target.checked)}/> Snap manual sync to nearest beat peak ({beatMarkers.length})</label></div>
            {(parsedCues.length ? parsedCues : manualCues).map((cue,index)=><div className="cue-time-row" key={"cue-time-"+index}><span className="cue-time-text">{index+1}. {cue.text}</span><label>Start<input type="number" min="0" step="0.05" value={cue.time.toFixed(2)} onChange={e=>editCueTiming(index,"time",Number(e.target.value))}/></label><label>End<input type="number" min="0" step="0.05" value={(cue.end ?? (parsedCues[index+1]?.time ?? duration ?? cue.time+3)).toFixed(2)} onChange={e=>editCueTiming(index,"end",Number(e.target.value))}/></label></div>)}
            <div className="section-title"><span>MULTI-LAYER LYRICS · {lyricLayers.length}/80</span><button className="text-button" onClick={addLyricLayer} disabled={lyricLayers.length>=80}>+ Add text layer</button></div>{lyricLayers.map(layer=><div className="lyric-layer-editor" key={layer.id}><div className="control-row"><b>{layer.name}</b><button className="text-button" onClick={()=>removeLyricLayer(layer.id)}>Remove</button></div><input aria-label={layer.name+" text"} value={layer.text} placeholder="Type extra lyric / translation / hook" onChange={e=>updateLyricLayer(layer.id,{text:e.target.value})}/><div className="control-row"><label>Position X</label><input type="range" min="5" max="95" value={layer.x} onChange={e=>updateLyricLayer(layer.id,{x:Number(e.target.value)})}/><label>Y</label><input type="range" min="5" max="95" value={layer.y} onChange={e=>updateLyricLayer(layer.id,{y:Number(e.target.value)})}/></div><div className="control-row"><label>Size</label><input type="range" min="12" max="90" value={layer.fontSize} onChange={e=>updateLyricLayer(layer.id,{fontSize:Number(e.target.value)})}/><input className="color-input" type="color" value={layer.color} onChange={e=>updateLyricLayer(layer.id,{color:e.target.value})}/><label><input type="checkbox" checked={layer.visible} onChange={e=>updateLyricLayer(layer.id,{visible:e.target.checked})}/> Show</label></div></div>)}
            {activeCueIndex>=0&&effectiveCues[activeCueIndex]&&<div className="word-timing-editor"><div className="section-title"><span>WORD-LEVEL TIMING</span><span>{effectiveCues[activeCueIndex].text.split(/\s+/).length} words</span></div>{effectiveCues[activeCueIndex].text.trim().split(/\s+/).map((word,index)=>{const cue=effectiveCues[activeCueIndex];const times=wordCueTimes[activeCueIndex]??cue.text.trim().split(/\s+/).map((_,i)=>cue.time+(i+.5)*((cue.end??effectiveCues[activeCueIndex+1]?.time??duration??cue.time+3)-cue.time)/cue.text.trim().split(/\s+/).length);return <label className="word-time-row" key={index}><span>{word}</span><input type="number" min={cue.time} step="0.01" value={(times[index]??cue.time).toFixed(2)} onChange={e=>updateWordTime(activeCueIndex,index,Number(e.target.value))}/></label>})}</div>}
            <button className="text-button" onClick={clearSync}>Clear manual timing</button>
          </section>}
          {activeTab === "fonts" && <section className="panel-content">
            <div className="section-title"><span>FONT LIBRARY</span><span className="count">120 built-in · {fontAssets.length} custom</span></div>
            <label className="upload-tile font-upload"><Type size={18}/><b>Import font files</b><small>TTF / OTF / WOFF / WOFF2<input type="file" accept=".ttf,.otf,.woff,.woff2" multiple onChange={(e) => addFiles(e.target.files, "font")}/></small></label>
            <label className="control-label">Preview font</label><select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>{FONT_CATALOG.map(name=><option key={name}>{name}</option>)}{fontAssets.map((asset) => <option key={asset.id} value={uploadedFontFamily(asset)}>{asset.file.name}</option>)}</select>
            <div className="asset-list">{fontAssets.map((asset) => <div className="asset-row" key={asset.id}><span className="asset-icon"><Type size={14}/></span><span className="asset-name">{asset.file.name}</span><button className="remove-button" onClick={() => removeAsset(asset.id)}><X size={14}/></button></div>)}</div>
          </section>}
          {activeTab === "templates" && <section className="panel-content"><div className="section-title"><span>BACKGROUND GALLERY</span><span className="count">100 MIXED STYLES</span></div>
            <p className="muted-copy">Cinematic · Nature · Romance · Anime · Devotional · Abstract · Space · Urban · Dream · Ocean</p>
            <div className="background-style-grid">{BACKGROUND_CATALOG.map(item=><button key={item.id} className={"background-style-tile "+(selectedBackground===item.id?"selected":"")} style={{background:item.css}} title={item.label} onClick={()=>setSelectedBackground(item.id)}><span>{item.label}</span></button>)}</div>
            <div className="section-title"><span>IMAGE / VIDEO LOOKS</span><span className="count">12 TREATMENTS</span></div><p className="muted-copy">Live preview + exported video colour treatment. Applies to uploaded photos and video clips.</p><div className="background-style-grid">{[{id:"warm-film",name:"Warm Film",css:"linear-gradient(135deg,#9b5d35,#e6b77a)"},{id:"dreamy",name:"Dreamy",css:"linear-gradient(135deg,#c4a6db,#f7d9bd)"},{id:"vignette",name:"Vignette",css:"linear-gradient(135deg,#222,#777)"},{id:"noir",name:"Noir",css:"linear-gradient(135deg,#080808,#aaa)"},{id:"vintage",name:"Vintage",css:"linear-gradient(135deg,#79533d,#d9b47d)"},{id:"cyberpunk",name:"Cyberpunk",css:"linear-gradient(135deg,#1822a4,#d12a9a)"},{id:"cold",name:"Arctic",css:"linear-gradient(135deg,#173b67,#a8e2f3)"},{id:"sunset",name:"Sunset",css:"linear-gradient(135deg,#8c3151,#ffb35e)"},{id:"fade",name:"Soft Fade",css:"linear-gradient(135deg,#b6b4ae,#eee)"},{id:"high-contrast",name:"High Contrast",css:"linear-gradient(135deg,#050505,#ffdb5c)"},{id:"matte",name:"Matte",css:"linear-gradient(135deg,#58665e,#c4c7a9)"},{id:"none",name:"Original",css:"linear-gradient(135deg,#555,#aaa)"}].map(item=><button key={item.id} className={"background-style-tile "+(imageEffect===item.id?"selected":"")} style={{background:item.css}} onClick={()=>setImageEffect(item.id as ImageEffect)}><span>{item.name}</span></button>)}</div>
            <div className="section-title"><span>NEW LYRICS TEMPLATE</span><span className="count">IMAGE + LYRICS QA</span></div>
            <article className={"template-card kinetic-template-card aurora-template-card "+(activeTemplate==="jizura-motion"?"template-active":"")}>
              <div className="template-preview template-preview-aurora" style={{background:"radial-gradient(circle at 18% 20%,#ff4fa366,transparent 34%),radial-gradient(circle at 82% 78%,#66e5ff66,transparent 38%),linear-gradient(135deg,#090d19,#28304a 55%,#713b58)"}}>
                <span className="template-kicker">JIZURA-INSPIRED · MOTION LAB</span><b>LYRICS<br/>IN MOTION</b><span className="template-preview-line">Theme-driven variations · per-line styles</span><span className="kinetic-preview-side">RANDOMIZE / REROLL / REWIND</span>
              </div>
              <div className="template-card-copy">
                <div className="template-card-title"><b>Motion Lab</b><span className="template-tag">Variation engine</span></div>
                <p>Build a fresh lyric-video look from theme-based motion, text effects, layouts and palettes. Your media, lyrics and timing stay intact.</p>
                <label className="control-label">Visual theme</label><select value={motionTheme} onChange={e=>setMotionTheme(e.target.value as MotionTheme)}><option value="cinematic">Cinematic</option><option value="kinetic">Kinetic</option><option value="pop">Pop</option><option value="editorial">Editorial</option><option value="ballad">Ballad</option><option value="horror">Horror</option></select>
                <button className="wide-button" onClick={createMotionVariation}>✦ Create variation</button>
                <div className="control-row"><button className="text-button" disabled={motionHistoryIndex<=0} onClick={()=>stepMotionVariation(-1)}>← Previous</button><span className="muted-copy">{motionHistoryIndex>=0?motionHistoryIndex+1+" / "+motionHistory.length:"No variations yet"}</span><button className="text-button" disabled={motionHistoryIndex<0||motionHistoryIndex>=motionHistory.length-1} onClick={()=>stepMotionVariation(1)}>Next →</button></div>
                <div className="control-row"><label className="control-label">Change one thing</label><select value={motionPart} onChange={e=>setMotionPart(e.target.value as typeof motionPart)}><option value="animation">Motion</option><option value="effect">Text effect</option><option value="layout">Layout</option><option value="color">Colour</option></select></div>
                <button className="wide-button" onClick={changeOneMotionPart}>↻ Reroll selected part</button>
              </div>
            </article>
            <label className="upload-tile font-upload" style={{marginBottom:12}}><Upload size={18}/><b>Add template file</b><small>Import .json template<input type="file" accept=".json,application/json" onChange={e=>{void importTemplateFile(e.target.files?.[0]);e.currentTarget.value="";}}/></small></label><p className="muted-copy">Imported JSON templates are saved in this browser.</p>
            {!removedTemplates.includes("pulse-story") && <>
            <article className={"template-card kinetic-template-card aurora-template-card " + (activeTemplate === "pulse-story" ? "template-active" : "")}>
              <div className="template-preview template-preview-aurora">
                <span className="template-kicker">NEW · AURORA PULSE</span>
                <b>YOUR<br/>STORY<br/>IN MOTION</b>
                <span className="template-preview-line">Tamil lyrics · image slideshow · word motion</span>
                <span className="kinetic-preview-side">PLAY / PAUSE / SYNC</span>
              </div>
              <div className="template-card-copy">
                <div className="template-card-title"><b>Aurora Pulse</b><span className="template-tag">16:9 · Preview Test</span></div>
                <p>A fresh template, separate from Ultimate Feature Test. It applies to your current uploads and creates sample Tamil/English lines only when your lyrics are empty.</p>
                <ul>
                  <li>Uses your uploaded images as a timed slideshow</li>
                  <li>Uses your own LRC/SRT or plain lyric lines</li>
                  <li>Image + lyrics preview can play without an audio track</li>
                  <li>Word colour, estimated word timing and motion presets</li>
                </ul>
                <button className="wide-button" onClick={applyPulseTemplate}>{activeTemplate === "pulse-story" ? "Re-apply Aurora Pulse" : "Apply New Aurora Pulse"}</button>
              </div>
              <button className="text-button" style={{color:"#ff8b8b",marginTop:8}} onClick={()=>permanentlyRemoveTemplate("pulse-story")}>Permanently remove template</button>
            </article>
            </>}
            {!removedTemplates.includes("balance-future") && <>
            <article className={"template-card kinetic-template-card aurora-template-card " + (activeTemplate === "balance-future" ? "template-active" : "")}>
              <div className="template-preview template-preview-aurora" style={{background:"radial-gradient(circle at 78% 18%, #7df9e866, transparent 34%), linear-gradient(135deg,#071b2b,#123f58 52%,#5b4770)"}}>
                <span className="template-kicker">NEW · BALANCE FUTURE</span>
                <b>FUTURE<br/>IN<br/>HARMONY</b>
                <span className="template-preview-line">Tamil lyrics · cinematic motion · balanced neon</span>
                <span className="kinetic-preview-side">PLAY / PAUSE / SYNC</span>
              </div>
              <div className="template-card-copy">
                <div className="template-card-title"><b>Balance Future</b><span className="template-tag">16:9 · New Style</span></div>
                <p>A separate futuristic look with cool teal light, soft gold highlights and cinematic lyric motion. Aurora Pulse remains available.</p>
                <ul>
                  <li>Uses your existing uploaded images, audio and lyrics</li>
                  <li>Supports plain lyrics and existing LRC/SRT timing</li>
                  <li>Includes three editable cinema, neon and gold presets</li>
                  <li>Does not remove or overwrite your other templates</li>
                </ul>
                <button className="wide-button" onClick={applyBalanceFutureTemplate}>{activeTemplate === "balance-future" ? "Re-apply Balance Future" : "Apply Balance Future"}</button>
              </div>
              <button className="text-button" style={{color:"#ff8b8b",marginTop:8}} onClick={()=>permanentlyRemoveTemplate("balance-future")}>Permanently remove template</button>
            </article>
            </>}
            {!removedTemplates.includes("core-motion") && <>
            <article className={"template-card kinetic-template-card aurora-template-card " + (activeTemplate === "core-motion" ? "template-active" : "")}>
              <div className="template-preview template-preview-aurora" style={{background:"radial-gradient(circle at 20% 18%, #ffbd5966, transparent 34%), radial-gradient(circle at 82% 78%, #8de3d166, transparent 38%), linear-gradient(135deg,#111827,#263746 54%,#60483a)"}}>
                <span className="template-kicker">NEW · CORE MOTION</span>
                <b>ONE LINE<br/>TEN WAYS<br/>TO MOVE</b>
                <span className="template-preview-line">Original core animations · effects · layouts</span>
                <span className="kinetic-preview-side">PLAY / EDIT / EXPORT</span>
              </div>
              <div className="template-card-copy">
                <div className="template-card-title"><b>Core Motion</b><span className="template-tag">16:9 · Original Core</span></div>
                <p>A distinct editorial-motion template built from the original core feature families, not the removed duplicate variants.</p>
                <ul>
                  <li>Cycles through all 10 core animation families across lyric lines</li>
                  <li>Uses all 10 core text-effect families and 10 layout families</li>
                  <li>Includes editable editorial, neon and kinetic presets</li>
                  <li>Preserves your uploaded media, audio and existing lyrics</li>
                </ul>
                <button className="wide-button" onClick={applyCoreMotionTemplate}>{activeTemplate === "core-motion" ? "Re-apply Core Motion" : "Apply Core Motion"}</button>
              </div>
              <button className="text-button" style={{color:"#ff8b8b",marginTop:8}} onClick={()=>permanentlyRemoveTemplate("core-motion")}>Permanently remove template</button>
            </article>
            </>}
            {customTemplates.map(item=><article className={"template-card kinetic-template-card aurora-template-card "+(activeTemplate===item.id?"template-active":"")} key={item.id}><div className="template-preview template-preview-aurora" style={{background:item.background??"linear-gradient(135deg,#172033,#35465d)"}}><span className="template-kicker">IMPORTED TEMPLATE</span><b>{item.name}</b><span className="template-preview-line">Custom JSON template</span></div><div className="template-card-copy"><div className="template-card-title"><b>{item.name}</b><span className="template-tag">Imported</span></div><button className="wide-button" onClick={()=>applyCustomTemplate(item)}>Apply template</button><button className="text-button" style={{color:"#ff8b8b",marginTop:8}} onClick={()=>permanentlyRemoveCustomTemplate(item.id)}>Permanently remove template</button></div></article>)}
             {activeTemplate && <button className="remove-template-button" onClick={removeAppliedTemplate}><X size={13}/> Remove applied template</button>}
            <p className="muted-copy">Upload a song, lyrics and several images/videos, then apply. Use the Inspector to inspect all 10 core options; 8 sample layers are loaded and the editor supports up to 80. Word timing is audio-assisted estimation, not AI alignment. Removing the template keeps your media and lyrics.</p>
          </section>}
          {activeTab === "effects" && <section className="panel-content"><div className="section-title"><span>TEXT EFFECT LIBRARY</span><span className="count">10 CORE OPTIONS</span></div><p className="muted-copy">Choose an effect to apply it to the current lyric line. Use Style scope in Inspector to apply to selected or all lines.</p><div className="effect-grid">{EFFECT_CATALOG.map(item=><button key={item.value} className={"effect-chip "+(selectedTextEffect===item.value?"active":"")} onClick={()=>{setTextEffect(item.value);updateActiveLineStyle({effect:item.value});setNotice(item.label+" applied to current lyric line.");}}>{item.label}</button>)}</div></section>}
        </aside>

        <aside className={"right-panel " + (mobileWorkspace === "inspector" ? "" : "mobile-hidden")}>
          <div className="panel-heading"><div><span className="eyebrow">STYLE & OUTPUT</span><h2>Inspector</h2></div><Settings2 size={16}/></div>
          <section className="inspector-section"><div className="section-title"><span>LYRIC STYLE & ANIMATION</span><Type size={14}/></div>
            <div className="control-row"><label className="control-label">Current lyric line</label><b>{activeCueIndex>=0?activeCueIndex+1:"—"} / {effectiveCues.length}</b></div>
            <div className="control-row"><label className="control-label">Style scope</label><select value={styleScope} onChange={e=>setStyleScope(e.target.value as "current"|"selected"|"all")}><option value="current">Current line</option><option value="selected">Selected lines ({selectedLineIndices.length})</option><option value="all">All lyric lines</option></select></div>
            <div className="control-row"><button className="text-button" onClick={()=>setSelectedLineIndices(effectiveCues.map((_,i)=>i))}>Select all lines</button><button className="text-button" onClick={()=>setSelectedLineIndices([])}>Clear selection</button></div>
            <div className="line-selection-list">{effectiveCues.map((cue,index)=><label key={index} className="line-selection-item"><input type="checkbox" checked={selectedLineIndices.includes(index)} onChange={e=>setSelectedLineIndices(list=>e.target.checked?[...list,index]:list.filter(i=>i!==index))}/><span>{index+1}. {cue.text}</span></label>)}</div>
            <div className="control-row"><button className="text-button" disabled={!styleUndo.length} onClick={undoStyle}>↶ Undo ({styleUndo.length})</button><button className="text-button" disabled={!styleRedo.length} onClick={redoStyle}>↷ Redo ({styleRedo.length})</button></div>
            <div className="control-row"><label className="control-label">Preview lyric layer</label><button className="text-button" onClick={()=>setLyricSelected(v=>!v)}>{lyricSelected?"Selected":"Select"}</button></div>
            <label className="control-label">Font family · 120 built-in options</label><select value={selectedFontFamily} onChange={e=>{setFontFamily(e.target.value);updateActiveLineStyle({fontFamily:e.target.value});}}>{FONT_CATALOG.map(name=><option key={name}>{name}</option>)}{fontAssets.map(asset=><option key={asset.id} value={uploadedFontFamily(asset)}>{asset.file.name}</option>)}</select>
            <div className="control-row"><label className="control-label">Font size</label><b>{selectedFontSize}px</b></div><input type="range" min="16" max="140" value={selectedFontSize} onChange={e=>{const v=Number(e.target.value);setFontSize(v);updateActiveLineStyle({fontSize:v});}}/>
            <label className="control-label">Lyrics animation · 10 core options</label><select value={selectedAnimation} onChange={e=>{const v=e.target.value as LyricAnimation;setLyricAnimation(v);updateActiveLineStyle({animation:v});}}>{ANIMATION_CATALOG.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select>
            <label className="control-label">Text special effect · 10 core options</label><select value={selectedTextEffect} onChange={e=>{const v=e.target.value as TextEffect;setTextEffect(v);updateActiveLineStyle({effect:v});}}>{EFFECT_CATALOG.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select>
            <label className="control-label">Lyrics layout · 10 core options</label><select value={selectedLayout} onChange={e=>{const v=e.target.value as LyricLayout;setLyricLayout(v);updateActiveLineStyle({layout:v});}}>{LAYOUT_CATALOG.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select>
            <div className="control-row"><label className="control-label">Text colour</label><input className="color-input" type="color" value={selectedTextColor} onChange={e=>{setTextColor(e.target.value);updateActiveLineStyle({color:e.target.value});}}/></div>
            <div className="control-row"><label className="control-label">Text opacity</label><b>{selectedOpacity}%</b></div><input type="range" min="10" max="100" value={selectedOpacity} onChange={e=>{const v=Number(e.target.value);setTextOpacity(v);updateActiveLineStyle({opacity:v});}}/>
            <div className="control-row"><label className="control-label">Outline thickness</label><b>{selectedOutline}px</b></div><input type="range" min="0" max="12" value={selectedOutline} onChange={e=>{const v=Number(e.target.value);setOutlineThickness(v);updateActiveLineStyle({outline:v});}}/>
            <div className="control-row"><label className="control-label">Shadow intensity</label><b>{selectedShadow}%</b></div><input type="range" min="0" max="100" value={selectedShadow} onChange={e=>{const v=Number(e.target.value);setShadowIntensity(v);updateActiveLineStyle({shadow:v});}}/>
            <div className="control-row"><label className="control-label">Letter spacing</label><b>{selectedLetterSpacing}px</b></div><input type="range" min="-2" max="12" value={selectedLetterSpacing} onChange={e=>{const v=Number(e.target.value);setLetterSpacing(v);updateActiveLineStyle({letterSpacing:v});}}/>
            <div className="control-row"><label className="control-label">Line spacing</label><b>{selectedLineSpacing}%</b></div><input type="range" min="90" max="220" value={selectedLineSpacing} onChange={e=>{const v=Number(e.target.value);setLineSpacing(v);updateActiveLineStyle({lineSpacing:v});}}/>
            <div className="control-row"><label className="control-label">Animation speed</label><b>{selectedAnimationSpeed}%</b></div><input type="range" min="25" max="250" value={selectedAnimationSpeed} onChange={e=>{const v=Number(e.target.value);setAnimationSpeed(v);updateActiveLineStyle({animationSpeed:v});}}/>
            <div className="section-title"><span>WORD TYPOGRAPHY</span><span>PER WORD</span></div>{activeCueIndex>=0&&effectiveCues[activeCueIndex]&&<><label className="control-label">Select word</label><select value={selectedWordIndex} onChange={e=>setSelectedWordIndex(Number(e.target.value))}>{effectiveCues[activeCueIndex].text.trim().split(/\s+/).map((word,index)=><option key={index} value={index}>{index+1}. {word}</option>)}</select><div className="control-row"><label className="control-label">Word colour</label><input className="color-input" type="color" value={wordStyles[activeCueIndex+"-"+selectedWordIndex]?.color??selectedTextColor} onChange={e=>setActiveWordStyle({color:e.target.value})}/></div><div className="control-row"><label className="control-label">Word size</label><b>{wordStyles[activeCueIndex+"-"+selectedWordIndex]?.fontSize??100}%</b></div><input type="range" min="50" max="200" value={wordStyles[activeCueIndex+"-"+selectedWordIndex]?.fontSize??100} onChange={e=>setActiveWordStyle({fontSize:Number(e.target.value)})}/><div className="control-row"><label className="control-label">Word weight</label><select value={wordStyles[activeCueIndex+"-"+selectedWordIndex]?.fontWeight??700} onChange={e=>setActiveWordStyle({fontWeight:Number(e.target.value)})}><option value="400">Regular</option><option value="600">Semi-bold</option><option value="700">Bold</option><option value="900">Black</option></select></div></>}
            <div className="section-title"><span>KEYFRAME ANIMATION</span><span>PER LINE</span></div><div className="control-row"><label className="control-label">Start scale</label><b>{keyframeStartScale}%</b></div><input type="range" min="40" max="160" value={keyframeStartScale} onChange={e=>updateActiveLineStyle({keyframeStartScale:Number(e.target.value)})}/><div className="control-row"><label className="control-label">End scale</label><b>{keyframeEndScale}%</b></div><input type="range" min="40" max="160" value={keyframeEndScale} onChange={e=>updateActiveLineStyle({keyframeEndScale:Number(e.target.value)})}/><div className="control-row"><label className="control-label">Start opacity</label><b>{keyframeStartOpacity}%</b></div><input type="range" min="0" max="100" value={keyframeStartOpacity} onChange={e=>updateActiveLineStyle({keyframeStartOpacity:Number(e.target.value)})}/><div className="control-row"><label className="control-label">End opacity</label><b>{keyframeEndOpacity}%</b></div><input type="range" min="0" max="100" value={keyframeEndOpacity} onChange={e=>updateActiveLineStyle({keyframeEndOpacity:Number(e.target.value)})}/>
            <div className="control-row"><label className="control-label">Word / letter delay</label><b>{selectedAnimationDelay}ms</b></div><input type="range" min="0" max="300" step="10" value={selectedAnimationDelay} onChange={e=>{const v=Number(e.target.value);setAnimationDelay(v);updateActiveLineStyle({animationDelay:v});}}/>
            <div className="control-row"><label className="control-label">Lyric position Y</label><b>{Math.round(lyricPosition.y)}%</b></div><input type="range" min={activeTemplate==="future-showcase"?48:5} max={activeTemplate==="future-showcase"?86:95} value={lyricPosition.y} onChange={e=>setLyricPosition(v=>({...v,y:Number(e.target.value)}))}/>
            <div className="section-title"><span>CUSTOM PRESET GALLERY</span><button className="text-button" onClick={saveStylePreset}>+ Save preset</button></div>{stylePresets.map(preset=><div className="preset-row" key={preset.id}><span>{preset.name}</span><button className="text-button" onClick={()=>applyStylePreset(preset)}>Apply</button><button className="text-button" onClick={()=>setStylePresets(list=>list.filter(item=>item.id!==preset.id))}>×</button></div>)}
            <div className="control-row"><label className="control-label">Mobile performance mode</label><input type="checkbox" checked={performanceMode} onChange={e=>setPerformanceMode(e.target.checked)}/></div>
            <button className="text-button" onClick={()=>{const targets=styleScope==="all"?effectiveCues.map((_,i)=>i):styleScope==="selected"?selectedLineIndices:[activeCueIndex];if(!targets.length||targets[0]<0){setNotice("Select lyric lines to reset.");return;}setStyleUndo(h=>[...h.slice(-49),lineStyles]);setStyleRedo([]);setLineStyles(p=>{const n={...p};targets.forEach(i=>{delete n[i];});return n;});setNotice("Reset style for "+targets.length+" line(s).");}}>Reset style for scope</button>
          </section>
          {mode === "advanced" && <section className="inspector-section"><div className="section-title"><span>ADVANCED EXPORT PROFILE</span><Download size={14}/></div>
            <label className="control-label">Aspect ratio</label><select value={aspectRatio} onChange={e=>setAspectRatio(e.target.value as "16:9"|"9:16")}><option value="16:9">16:9 Landscape</option><option value="9:16">9:16 Portrait</option></select><label className="control-label">Resolution</label><select value={quality} onChange={(e) => setQuality(e.target.value)}><option>720p</option><option>1080p</option><option>1440p</option><option>4K</option></select>
            <label className="control-label">Frame rate</label><select value={fps} onChange={(e) => setFps(e.target.value)}>{["24","25","30","50","60"].map((v) => <option key={v}>{v}</option>)}</select>
            <label className="control-label">Bitrate (Mbps)</label><select value={bitrate} onChange={(e) => setBitrate(e.target.value)}>{["8","16","25","40","60","80","100","120","150"].map((v) => <option key={v}>{v}</option>)}</select>
          </section>}
          <section className="inspector-section"><div className="section-title"><span>PROJECT INFO</span></div><div className="info-row"><span>Media assets</span><b>{assets.length}</b></div><div className="info-row"><span>Lyrics lines</span><b>{lineCount}</b></div><div className="info-row"><span>Timed cues</span><b>{cues.length}</b></div><div className="info-row"><span>Duration</span><b>{timeLabel(duration)}</b></div></section>
        </aside>
      </main>
      <footer className="statusbar"><span><i className="status-dot"/> {notice}</span><span>ULTRA LYRICS STUDIO <b>v0.2.0</b></span></footer>
      {exportOpen && <div className="export-backdrop"><section className="export-dialog">
        <div className="panel-heading"><div><span className="eyebrow">RENDER SETTINGS</span><h2>Export video</h2></div><button className="icon-button" disabled={exporting} onClick={()=>setExportOpen(false)}><X size={16}/></button></div>
        <label className="control-label">Resolution</label><select value={quality} disabled={exporting} onChange={e=>setQuality(e.target.value)}>{["720p","1080p","1440p","4K"].map(v=><option key={v}>{v}</option>)}</select>
        <label className="control-label">Frame rate</label><select value={fps} disabled={exporting} onChange={e=>setFps(e.target.value)}>{["24","25","30","50","60"].map(v=><option key={v}>{v}</option>)}</select>
        <label className="control-label">Bitrate (Mbps)</label><select value={bitrate} disabled={exporting} onChange={e=>setBitrate(e.target.value)}>{["8","16","25","40","60","80","100","120","150"].map(v=><option key={v}>{v}</option>)}</select>
        <label className="control-label">Export format</label><select value={exportFormat} disabled={exporting} onChange={e=>setExportFormat(e.target.value as "webm"|"mp4")}><option value="mp4">MP4 (if browser encoder supports it)</option><option value="webm">WebM</option></select>
        <div className="export-progress-wrap"><div className="export-progress-meta"><b>{exportFrames} / {exportTotalFrames} frames</b><b>{exportTotalFrames?Math.floor(exportFrames/exportTotalFrames*100):0}%</b></div><div className="export-progress"><div style={{width:(exporting&&exportTotalFrames?Math.min(100,exportFrames/exportTotalFrames*100):0)+"%"}}/></div></div>
        <p className="muted-copy">Exports {exportFormat.toUpperCase()} using the browser encoder. MP4 availability depends on browser/device support. 150 Mbps is a requested target; the browser may cap it. Keep this tab open while rendering.</p>
        {exporting?<button className="wide-button cancel-export-button" onClick={cancelExport}>Cancel export</button>:<button className="wide-button" onClick={exportVideo}>Start export</button>}
      </section></div>}
      <canvas ref={exportCanvasRef} className="export-canvas"/>
      {selectedAudio && <audio ref={audioRef} src={selectedAudio.url} preload="metadata" onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)} onTimeUpdate={(e) => { setCurrentTime(e.currentTarget.currentTime); syncVideoToAudio(e.currentTarget.currentTime); }} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); videoRef.current?.pause(); }} onError={() => { setPlaying(false); setNotice("Audio decode failed. Try MP3 or AAC audio."); }}/>}
    </div>
  );
}
export default App;
