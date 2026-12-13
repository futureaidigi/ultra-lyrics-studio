import { useEffect, useMemo, useRef, useState } from "react";
import {
  AudioLines, ChevronDown, Clapperboard, CloudUpload, Download, Film,
  FolderOpen, ImagePlus, Layers3, Music2, Play, Plus, Settings2,
  Sparkles, Subtitles, Type, Upload, WandSparkles, X, ZoomIn
} from "lucide-react";

type Asset = { id: string; file: File; url: string; kind: "image" | "video" | "audio" | "subtitle" | "font" };
type Tab = "media" | "lyrics" | "fonts" | "templates" | "effects";

const demoLyrics = "Your lyrics will appear here\nPaste or type your song lyrics to begin.";

function App() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [lyrics, setLyrics] = useState(demoLyrics);
  const [activeTab, setActiveTab] = useState<Tab>("media");
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(42);
  const [fontFamily, setFontFamily] = useState("Georgia");
  const [textColor, setTextColor] = useState("#ffffff");
  const [quality, setQuality] = useState("1080p");
  const [fps, setFps] = useState("30");
  const [bitrate, setBitrate] = useState("16");
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("Workspace ready — add your media to get started.");
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const imageAssets = assets.filter((a) => a.kind === "image" || a.kind === "video");
  const audioAssets = assets.filter((a) => a.kind === "audio");
  const subtitleAssets = assets.filter((a) => a.kind === "subtitle");
  const fontAssets = assets.filter((a) => a.kind === "font");
  const activePreview = assets.find((a) => a.id === selectedAsset) ?? imageAssets[0];

  useEffect(() => () => assets.forEach((a) => URL.revokeObjectURL(a.url)), []);

  const addFiles = (files: FileList | null, kind: Asset["kind"]) => {
    if (!files?.length) return;
    const accepted = Array.from(files).filter((file) => {
      if (kind === "image") return file.type.startsWith("image/");
      if (kind === "video") return file.type.startsWith("video/");
      if (kind === "audio") return file.type.startsWith("audio/");
      if (kind === "font") return /\.(ttf|otf|woff2?)$/i.test(file.name);
      return /\.(srt|lrc|txt)$/i.test(file.name);
    });
    const next = accepted.map((file) => ({
      id: crypto.randomUUID(), file, url: URL.createObjectURL(file), kind
    }));
    setAssets((current) => [...current, ...next]);
    if (kind === "image" || kind === "video") setSelectedAsset(next[0]?.id ?? selectedAsset);
    if (kind === "subtitle" && accepted[0]) {
      accepted[0].text().then((text) => setLyrics(text));
    }
    setNotice(accepted.length ? `Added ${accepted.length} ${kind} file(s).` : `No supported ${kind} files selected.`);
  };

  const removeAsset = (id: string) => {
    setAssets((current) => {
      const item = current.find((a) => a.id === id);
      if (item) URL.revokeObjectURL(item.url);
      return current.filter((a) => a.id !== id);
    });
    if (selectedAsset === id) setSelectedAsset(null);
    setNotice("Asset removed from this workspace.");
  };

  const lineCount = useMemo(() => lyrics.split("\n").filter((line) => line.trim()).length, [lyrics]);

  const handlePlay = async () => {
    const audio = audioRef.current;
    if (!audio) {
      setNotice("Upload an MP3 or WAV file to play your soundtrack.");
      return;
    }
    try {
      if (playing) { audio.pause(); setPlaying(false); }
      else { await audio.play(); setPlaying(true); }
    } catch { setNotice("The selected audio could not be played in this browser."); }
  };

  const renderPreview = () => {
    if (activePreview?.kind === "video") return <video ref={videoRef} className="preview-media" src={activePreview.url} controls />;
    if (activePreview?.kind === "image") return <img className="preview-media" src={activePreview.url} alt={activePreview.file.name} />;
    return <div className="preview-placeholder"><div className="preview-orb"><AudioLines size={34} /></div><span>YOUR CANVAS</span><small>Upload an image or video to preview your scene</small></div>;
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><WandSparkles size={19}/></span><span>ULTRA <b>LYRICS</b><small>STUDIO</small></span></a>
        <div className="topbar-center"><span className="status-dot"/> Untitled project <ChevronDown size={14}/><span className="saved-label">All changes local</span></div>
        <div className="top-actions"><button className="icon-button" title="Project settings"><Settings2 size={17}/></button><button className="export-button" onClick={() => setNotice("Export pipeline is the next milestone. Export settings are saved in this workspace.")}><Download size={16}/> Export video</button></div>
      </header>

      <nav className="quick-tools" aria-label="Quick editing tools">
        {["Select","Trim","Split","Transition","Keyframes","Text","Effects","Color"].map((tool) => <button key={tool} onClick={() => setNotice(`${tool} tool is part of the upcoming editing-engine milestone.`)}>{tool}</button>)}
      </nav>
      <main className="studio">
        <aside className="left-panel">
          <div className="panel-heading"><div><span className="eyebrow">PROJECT WORKSPACE</span><h2>Editor</h2></div><button className="icon-button"><FolderOpen size={17}/></button></div>
          <nav className="side-tabs">
            <button className={activeTab === "media" ? "active" : ""} onClick={() => setActiveTab("media")}><Layers3 size={16}/> Media</button>
            <button className={activeTab === "lyrics" ? "active" : ""} onClick={() => setActiveTab("lyrics")}><Type size={16}/> Lyrics</button>
            <button className={activeTab === "fonts" ? "active" : ""} onClick={() => setActiveTab("fonts")}><Type size={16}/> Fonts</button>
            <button className={activeTab === "templates" ? "active" : ""} onClick={() => setActiveTab("templates")}><Clapperboard size={16}/> Templates</button>
            <button className={activeTab === "effects" ? "active" : ""} onClick={() => setActiveTab("effects")}><Sparkles size={16}/> Effects</button>
          </nav>

          {activeTab === "media" && <section className="panel-content">
            <div className="section-title"><span>ASSETS</span><span className="count">{assets.length} files</span></div>
            <label className="upload-tile"><ImagePlus size={20}/><b>Add images</b><small>JPG, PNG, WEBP</small><input type="file" accept="image/*" multiple onChange={(e) => addFiles(e.target.files, "image")}/></label>
            <label className="upload-tile compact"><Film size={18}/><span><b>Add videos</b><small>MP4 and browser-supported video</small></span><input type="file" accept="video/mp4,video/*" multiple onChange={(e) => addFiles(e.target.files, "video")}/></label>
            <label className="upload-tile compact"><Music2 size={18}/><span><b>Add audio</b><small>MP3, WAV</small></span><input type="file" accept="audio/mpeg,audio/wav,audio/*" multiple onChange={(e) => addFiles(e.target.files, "audio")}/></label>
            <label className="upload-tile compact"><Subtitles size={18}/><span><b>Import lyrics file</b><small>SRT, LRC, TXT</small></span><input type="file" accept=".srt,.lrc,.txt" multiple onChange={(e) => addFiles(e.target.files, "subtitle")}/></label>
            <label className="upload-tile compact"><Type size={18}/><span><b>Upload fonts</b><small>TTF, OTF, WOFF</small></span><input type="file" accept=".ttf,.otf,.woff,.woff2" multiple onChange={(e) => addFiles(e.target.files, "font")}/></label>
            <div className="asset-list">
              {assets.map((asset) => <div className={selectedAsset === asset.id ? "asset-row selected" : "asset-row"} key={asset.id} onClick={() => setSelectedAsset(asset.id)}>
                <span className="asset-icon">{asset.kind === "audio" ? <Music2 size={15}/> : asset.kind === "font" ? <Type size={15}/> : asset.kind === "subtitle" ? <Subtitles size={15}/> : asset.kind === "video" ? <Film size={15}/> : <ImagePlus size={15}/>}</span>
                <span className="asset-name">{asset.file.name}<small>{(asset.file.size / 1024 / 1024).toFixed(1)} MB · {asset.kind}</small></span>
                <button className="remove-button" title="Remove asset" onClick={(e) => { e.stopPropagation(); removeAsset(asset.id); }}><X size={14}/></button>
              </div>)}
            </div>
          </section>}

          {activeTab === "lyrics" && <section className="panel-content">
            <div className="section-title"><span>LYRICS SOURCE</span></div>
            <label className="upload-tile compact"><Subtitles size={18}/><span><b>Import SRT / LRC / TXT</b><small>Load timed or plain lyrics</small></span><input type="file" accept=".srt,.lrc,.txt" onChange={(e) => addFiles(e.target.files, "subtitle")}/></label>
            <textarea className="lyrics-input" value={lyrics} onChange={(e) => setLyrics(e.target.value)} placeholder="Paste or type your lyrics here..." />
            <div className="field-note">{lineCount} non-empty lines</div>
          </section>}

          {activeTab === "fonts" && <section className="panel-content">
            <div className="section-title"><span>FONT LIBRARY</span><span className="count">{fontAssets.length} custom</span></div>
            <label className="upload-tile"><Type size={20}/><b>Import custom fonts</b><small>TTF, OTF, WOFF, WOFF2</small><input type="file" accept=".ttf,.otf,.woff,.woff2" multiple onChange={(e) => addFiles(e.target.files, "font")}/></label>
            <div className="font-preview-card" style={{fontFamily}}>Aa <span>Live typography preview</span></div>
            <div className="asset-list">{fontAssets.map((asset) => <div className="asset-row" key={asset.id}>
              <span className="asset-icon"><Type size={15}/></span><span className="asset-name">{asset.file.name}<small>Custom font file</small></span>
              <button className="remove-button" title="Remove font" onClick={() => removeAsset(asset.id)}><X size={14}/></button>
            </div>)}</div>
            <p className="muted-copy">Uploaded fonts are listed here. Font activation and the expanded font catalogue are coming in a later milestone.</p>
          </section>}

          {activeTab === "templates" && <section className="panel-content">
            <div className="section-title"><span>TEMPLATE LIBRARY</span></div>
            <div className="empty-card"><Clapperboard size={25}/><b>Template engine coming next</b><small>We'll add reusable scene timing, keyframes, transitions, effects and lyric styling templates.</small></div>
            <label className="upload-tile compact"><Upload size={18}/><span><b>Import template package</b><small>Template format support will be added in a later milestone</small></span><input type="file" accept=".json,.zip" onChange={() => setNotice("Template import is planned; the template schema is not implemented yet.")}/></label>
          </section>}

          {activeTab === "effects" && <section className="panel-content">
            <div className="section-title"><span>QUICK EFFECTS</span></div>
            <div className="effect-grid">{["Fade in","Fade out","Soft glow","Film grain","Rain","Fog","Light leak","Vignette"].map((effect) => <button key={effect} className="effect-chip" onClick={() => setNotice(`${effect} is queued for the effects engine milestone.`)}><Sparkles size={14}/>{effect}</button>)}</div>
            <p className="muted-copy">These are planned effect controls. The rendering engine will make them real in a later phase.</p>
          </section>}
        </aside>

        <section className="center-panel">
          <div className="canvas-toolbar"><div><span className="eyebrow">LIVE PREVIEW</span><b>Scene 01</b></div><div className="canvas-tools"><span className="ratio-pill">16:9</span><button className="icon-button"><ZoomIn size={16}/></button></div></div>
          <div className="preview-stage"><div className="preview-frame">{renderPreview()}<div className="lyric-overlay" style={{fontFamily, fontSize, color: textColor}}>{lyrics.split("\n").filter(Boolean).slice(0, 2).join(" ")}</div></div></div>
          <div className="transport"><button className="play-button" onClick={handlePlay}><Play size={16} fill="currentColor"/></button><span className="timecode">00:00:00:00</span><div className="scrub-track"><span/></div><span className="timecode">00:00:00:00</span><span className="preview-quality">PREVIEW</span></div>
          <div className="timeline">
            <div className="timeline-head"><b><AudioLines size={15}/> Timeline</b><span>00:00</span><button className="icon-button"><Plus size={16}/></button></div>
            {["Video / Images","Lyrics","Effects","Audio"].map((track, i) => <div className="track-row" key={track}><span className="track-label">{track}</span><div className="track-lane">{i === 0 && imageAssets.length > 0 ? imageAssets.map((a) => <span className="clip" key={a.id}>{a.file.name}</span>) : i === 1 && lyrics.trim() ? <span className="clip lyric-clip">Lyrics · {lineCount} lines</span> : i === 3 && audioAssets.length ? <span className="clip audio-clip">{audioAssets[0].file.name}</span> : <span className="lane-placeholder">Drop {track.toLowerCase()} here</span>}</div></div>)}
          </div>
        </section>

        <aside className="right-panel">
          <div className="panel-heading"><div><span className="eyebrow">PROPERTIES</span><h2>Inspector</h2></div><Settings2 size={17}/></div>
          <section className="inspector-section"><div className="section-title"><span>LYRIC TYPOGRAPHY</span><Type size={15}/></div>
            <label className="control-label">Font family</label><select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}><option>Georgia</option><option>Arial</option><option>Impact</option><option>Trebuchet MS</option><option>Courier New</option></select>
            <div className="control-row"><label className="control-label">Font size</label><b>{fontSize}px</b></div><input type="range" min="16" max="100" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))}/>
            <div className="control-row"><label className="control-label">Text color</label><input className="color-input" type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)}/></div>
          </section>
          <section className="inspector-section"><div className="section-title"><span>EXPORT SETTINGS</span><Download size={15}/></div>
            <label className="control-label">Resolution</label><select value={quality} onChange={(e) => setQuality(e.target.value)}><option>720p</option><option>1080p</option><option>4K</option></select>
            <label className="control-label">Frame rate</label><select value={fps} onChange={(e) => setFps(e.target.value)}>{["24","25","30","50","60"].map((v) => <option key={v}>{v}</option>)}</select>
            <label className="control-label">Bitrate (Mbps)</label><select value={bitrate} onChange={(e) => setBitrate(e.target.value)}>{["8","16","25","40","60"].map((v) => <option key={v}>{v}</option>)}</select>
            <button className="wide-button" onClick={() => setNotice(`Selected export profile: ${quality} · ${fps} FPS · ${bitrate} Mbps. Rendering is not wired up yet.`)}><Download size={15}/> Save export profile</button>
          </section>
          <section className="inspector-section"><div className="section-title"><span>PROJECT INFO</span></div><div className="info-row"><span>Media assets</span><b>{assets.length}</b></div><div className="info-row"><span>Lyrics lines</span><b>{lineCount}</b></div><div className="info-row"><span>Custom fonts</span><b>{fontAssets.length}</b></div><div className="info-row"><span>Subtitle files</span><b>{subtitleAssets.length}</b></div></section>
        </aside>
      </main>
      <footer className="statusbar"><span><i className="status-dot"/> {notice}</span><span>ULTRA LYRICS STUDIO <b>v0.1.0</b></span></footer>
      {audioAssets[0] && <audio ref={audioRef} src={audioAssets[0].url} onEnded={() => setPlaying(false)} />}
    </div>
  );
}

export default App;