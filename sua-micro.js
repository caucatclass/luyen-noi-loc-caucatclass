/* Sửa lỗi micro 26/12/2026. Nạp SAU index.html, thay các hàm cùng tên:
   - Mở trong Zalo / Messenger: nhắc mở bằng trình duyệt
   - Micro bị ngắt (cuộc gọi, rớt tai nghe): tự mở lại, giữ số giây đã nói
   - Không nghe thấy tiếng 12 giây: báo cho học sinh
   Muốn bỏ: xoá dòng <script src="sua-micro.js"> ở cuối index.html */
/* ===== Mở trong Zalo / Messenger: máy không chép được lời, nhắc mở bằng trình duyệt ===== */
function trongApp(){ return /Zalo|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(navigator.userAgent||'') }
function nhacMoNgoai(){
  var link=location.href.split('#')[0], td=LA_IOS?'Safari':'Chrome';
  guardBox('<div class="gi2">🌐</div><h3>Em mở web bằng '+td+' nhé</h3>'
  + '<p>Em đang mở trong <b>Zalo / Messenger</b>. Ở đây máy <b>không chép được lời em nói</b>, phút luyện dễ bị <b>chờ duyệt</b> hoặc không được tính.</p>'
  + (LA_ANDROID? '<a href="intent://'+esc(link.replace(/^https?:\/\//,''))+'#Intent;scheme=https;package=com.android.chrome;end" class="chinh" '
      + 'style="display:block;text-align:center;text-decoration:none;padding:13px;border-radius:12px;background:var(--xanh);color:#fff;font-weight:800">🚀 Mở bằng Chrome</a>' : '')
  + '<p>• Bấm dấu <b>⋯</b> ở góc trên → <b>Mở bằng trình duyệt</b>.<br>• Hoặc sao chép link dưới đây rồi dán vào <b>'+td+'</b>:</p>'
  + '<input id="gLink" readonly value="'+esc(link)+'" style="width:100%;box-sizing:border-box;padding:9px">'
  + '<button class="chinh" id="gChep" style="width:100%;margin-top:8px">📋 Sao chép link</button>'
  + '<div><button class="nhe" style="margin-top:8px" onclick="closeGuard()">Không mở được, vẫn luyện ở đây</button></div>');
  $('gChep').onclick=function(){
    var i=$('gLink'), ok=false, b=this; i.focus(); i.select(); try{ i.setSelectionRange(0,999); ok=document.execCommand('copy') }catch(e){}
    if(ok) b.textContent='✅ Đã sao chép, em dán vào '+td;
    else if(navigator.clipboard) navigator.clipboard.writeText(link).then(function(){ b.textContent='✅ Đã sao chép, em dán vào '+td },function(){ b.textContent='Em giữ tay vào ô link → Sao chép' });
    else b.textContent='Em giữ tay vào ô link → Sao chép';
  };
}
if(trongApp()) window.addEventListener('load', function(){ setTimeout(nhacMoNgoai, 500) });

function micSong(){ var t=MIC.stream && MIC.stream.getAudioTracks()[0]; return !!t && t.readyState==='live' }
function danhThucMic(){ try{ if(MIC.ac && MIC.ac.state!=='running' && MIC.ac.state!=='closed') MIC.ac.resume().catch(function(){}) }catch(e){} }
function moMic(){
  if(MIC.stream && !micSong()) dongMic();      // micro cũ đã bị ngắt (cuộc gọi, rớt tai nghe): mở lại từ đầu
  if(MIC.stream || MIC.daXinQuyen){ danhThucMic(); return Promise.resolve(); }
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)
    return Promise.reject(new Error('Trình duyệt không hỗ trợ micro'));
  return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
    .then(function(st){
      MIC.stream=st; MIC.daXinQuyen=true;
      try{
        var AC=window.AudioContext||window.webkitAudioContext;
        MIC.ac=new AC();
        if(MIC.ac.state==='suspended') MIC.ac.resume();
        var src=MIC.ac.createMediaStreamSource(st);
        MIC.an=MIC.ac.createAnalyser(); MIC.an.fftSize=1024; src.connect(MIC.an);
        MIC.buf=new Uint8Array(MIC.an.fftSize);
      }catch(e){}
    });
}

function batDauNoi(){
  if(!S || S.dangNoi) return;
  moMic().then(function(){
    S.dangNoi=true; S.ndLoi=false;
    veMau();
    S.chepGoc = S.banChep || ''; S.chepPhien = '';
    S.nd = taoNhanDang(); if(S.nd){ try{ S.nd.start() }catch(e){} }
    batGhiMau();
    $('lBD').disabled=true; $('lTam').disabled=false;
    tb('lTB','ok','🔴 Đang nghe… em nói bằng tiếng Anh, nói càng nhiều càng tốt.');
    clearInterval(MIC.dong);
    var coTieng=false, chepTruoc=(S.banChep||'').length, imLangGiay=0, daBaoIm=false;
    MIC.dong=setInterval(function(){
      if(MIC.an){
        var rms=doTieng();
        $('lSong').style.width=Math.min(100,rms*500)+'%';
        if(rms>0.012) coTieng=true;
      }
      MIC.to=(MIC.to||0)+100;
      if(MIC.to>=1000){
        MIC.to=0;
        if(!micSong()) return noiLaiMic();
        danhThucMic();
        if(!MIC.an){
          // Android: coi là có tiếng khi lời chép được dài thêm
          var nay=(S.banChep||'').length;
          coTieng = nay>chepTruoc; chepTruoc=nay;
          $('lSong').style.width=(coTieng?60:0)+'%';
        }
        if(coTieng){ imLangGiay=0; if(daBaoIm){ daBaoIm=false; tb('lTB','ok','🔴 Đang nghe… em nói bằng tiếng Anh, nói càng nhiều càng tốt.') } }
        else if(++imLangGiay===12){ daBaoIm=true;
          tb('lTB','loi','⚠️ Máy <b>không nghe thấy tiếng</b> nên đồng hồ đang dừng. Nếu em đang nói: nói to hơn, tháo tai nghe Bluetooth, '
            +'tắt ứng dụng đang dùng micro (Zalo call, Meet…), rồi bấm Tạm dừng và Bắt đầu nói lại.'); }
        if(coTieng){ S.giayDoan++; S.giayTong++; S.noiCau[S.maCau]=(S.noiCau[S.maCau]||0)+1; veDongHo() }
        if(S.ghi){
          S.ghi.giay++; if(coTieng) S.ghi.coTieng++;
          if(S.ghi.giay>=MAU_DAI){ dungGhiMau(); batGhiMau(); }
        }
        // đã nói khá lâu mà máy gần như không chép được chữ nào => báo em ngay
        if(S.giayDoan===45 && coNhanDang() && (S.banChep||'').split(/\s+/).filter(Boolean).length<5)
          tb('lTB','loi','⚠️ Máy <b>chưa chép được lời em nói</b>. Em kiểm tra micro, mở bằng <b>Google Chrome</b> trên laptop nếu được. '
            +'Nói to, rõ, bằng tiếng Anh. Đoạn này có thể phải <b>chờ cô duyệt</b>.');
        coTieng=false;
        if(S.giayDoan >= CFG.tuDongLuuPhut*60) luuDoan(false);
      }
    },100);
  }).catch(function(e){
    tb('lTB','loi','Chưa dùng được micro. Em bấm <b>Cho phép / Allow</b> rồi thử lại.');
  });
}

/** Micro bị ngắt giữa chừng: tự mở lại và nói tiếp */
function noiLaiMic(){
  var buoi=S;
  tamDung();
  tb('lTB','cho','🔄 Micro vừa bị ngắt, máy đang mở lại…');
  moMic().then(function(){ if(S===buoi && !S.done && !S.pause) batDauNoi() }).catch(function(){
    tb('lTB','loi','⚠️ Micro bị ngắt (có cuộc gọi hoặc rớt tai nghe). Phần đã nói <b>vẫn được giữ</b>. Em bấm <b>⏺ Bắt đầu nói</b> để mở lại micro.');
  });
}
