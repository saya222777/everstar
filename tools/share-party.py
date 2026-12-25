"""Build the multiplayer edition without changing the single-player downloads."""
import base64
import re
import subprocess
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / '分享包'
GAME = '暮星學院－好友同行.html'
LETTER = '00－同行邀請函.html'
subprocess.run(['node','tools/build-party.cjs'], cwd=ROOT, check=True)
template = (ROOT / 'tools/invitation.html').read_text(encoding='utf-8')
letter = template.split('<section>',1)[0].replace('入學邀請函','同行邀請函').replace('暮星學院.html', GAME)
image = base64.b64encode((ROOT / 'art/好友同行.jpg').read_bytes()).decode('ascii')
letter = letter.replace('CAMPUS_SCENE','data:image/jpeg;base64,' + image)
letter = re.sub(r'alt="[^"]+"','alt="穿上兩件不同顏色的校袍，在映月長橋一起拍張照。"',letter)
letter = letter.replace('<!-- ALBUM -->','')
letter = letter.replace('</style>', '''@media(min-width:881px){article img{width:64%;object-position:50%}article:before{background:linear-gradient(90deg,#111e37 36%,#111e37e5 39%,transparent 56%)}}
@media(min-width:671px) and (max-width:880px){article img{width:64%}article:before{background:linear-gradient(90deg,#111e37 35%,#111e37e5 39%,transparent 57%)}}
@media(min-width:671px){article img{mask-image:linear-gradient(black 80%,transparent 92%)}}
details{margin-top:1em;color:#c7d6e5}summary{cursor:pointer;color:var(--gold)}summary:hover{text-decoration:underline}
</style>''')
letter = re.sub(r'<p>今晚，.*?</p>','<p>今晚，想約你來學院走走。<br>穿上你喜歡的校袍，<br>我們在映月長橋見。</p>',letter)
letter += '''<section>
  <h2>和朋友相約</h2>
  <div class="keys"><span><kbd>1</kbd>好友同行</span><span><kbd>2</kbd>揮手</span><span><kbd>3</kbd>合照</span><span><kbd>4</kbd>引路</span><span><kbd>W A S D</kbd>移動</span><span><kbd>空白鍵</kbd>跳躍</span><span>拖曳滑鼠轉向</span><span><kbd>E</kbd>互動</span><span><kbd>M</kbd>地圖</span><span><kbd>R</kbd>回長橋</span></div>
  <p>① 每人各自在電腦上開啟<strong>好友同行版</strong>，按 <strong>1</strong>，輸入自己的暱稱。由一人按「建立房間」，私下傳送 12 碼房號給朋友。</p>
  <p>② 其他人貼上房號，按「加入房間」。看到對方的名字後按「回到遊戲」。房主請保持遊戲開啟，每房含房主最多 6 人。</p>
  <p>③ 走散時按 <strong>1 → 前往會合</strong>，或按 <strong>M → 星海列車</strong> 各自選同一站。站在一起按 <strong>3</strong> 拍合照，照片只下載到拍攝者的電腦。</p>
  <details><summary>遇到連線問題或想在同一個 Wi-Fi 下玩</summary>
   <p>先確認每個人都用這一版，房主還在房內，房號有 12 碼。短暫斷線會嘗試重連。若房主關閉了遊戲，請建立新房，傳新的房號。</p>
   <p>若房號配對失敗，試試「手動配對」。雙方按 1 → 手動配對，房主建立邀請並將全文私訊給一位朋友。朋友按「我有邀請」，貼上後產生回信，再把回信全文傳回去。房主貼入回信，按「確認連線」。每位朋友需要獨立的一組信件。</p>
   <p>手動配對預設適用於可互通的同一區域網路。若在不同網路，可於產生邀請和回信前勾選 Google STUN。某些路由器、訪客 Wi-Fi 或防火牆可能阻擋連線。</p>
  </details>
  <details><summary>一起玩的範圍與隱私</summary>
   <p>同行可看見彼此的暱稱、區域、位置、動作和造型，戶外天候及晨昏由房主決定。載具巡遊各自進行，可到出發點等朋友。解謎、印記、個人房間擺設、留言及紀念照各自留在本機。前往時砂遺庭需要各自完成地牢謎題。</p>
   <p>開房與加入時會使用 PeerJS 配對服務及 Google STUN 協助 WebRTC 連線，必要時可能經中繼。對方可能看到網路位址。房號、邀請與回信請只傳給信任的朋友。不需要攝影機、麥克風或帳號。</p>
   <p>請每人用自己的遊戲檔。按 <strong>I → 另存旅程副本</strong> 可帶走自己的進度與私人照片，房號及同伴不會寫入。請分享原始 ZIP，自己保留旅程副本。</p>
  </details>
 </section>
 <footer>請先完整解壓縮，將檔案放在一起。用電腦版 Chrome 或 Edge 開啟「暮星學院－好友同行.html」，需支援 WebGL 2 並開啟圖形加速。不開房也可以單人遊玩。</footer>
</main></html>'''
files = {LETTER: letter.encode('utf-8'), GAME: (ROOT / GAME).read_bytes()}
assert f'href="{GAME}"' in letter and '單人離線遊戲' not in letter
assert all(b'file:///' not in f and b':\\users\\' not in f.lower() for f in files.values())
DEST.mkdir(exist_ok=True)
target = DEST / '暮星學院－好友同行.zip'
temp = target.with_suffix('.zip.part')
with zipfile.ZipFile(temp,'w',zipfile.ZIP_DEFLATED,compresslevel=7) as archive:
    for key,data in files.items():
        archive.writestr(key,data)
with zipfile.ZipFile(temp) as archive:
    assert archive.namelist()==list(files) and all(archive.read(k)==v for k,v in files.items())
temp.replace(target)
print(target.name,target.stat().st_size,'bytes')
