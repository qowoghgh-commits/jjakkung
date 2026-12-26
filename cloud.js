/* 구글 로그인과 Firestore 저장을 화면(index.html)에 이어 주는 파일 */
(() => {
  const app = firebase.initializeApp(window.JJAK_CONFIG), auth = firebase.auth(), fs = firebase.firestore();
  auth.languageCode = 'ko';
  let user = null, open;
  const signedIn = new Promise(r => open = r);

  // data/users/<uid>/main → jjakkung/<uid>/app/main , data/users/<uid>/lists/rounds → jjakkung/<uid>/rounds
  const where = p => {
    const s = p.split('/').slice(3), rest = s[0] === 'lists' ? s.slice(1) : ['app', ...s];
    return `jjakkung/${user.uid}/${rest.join('/')}`;
  };
  const wrap = ref => ({
    get: () => ref.get(), set: d => ref.set(d), delete: () => ref.delete(),
    onSnapshot: (ok, no) => ref.onSnapshot({ includeMetadataChanges: true }, ok, no)
  });
  const kit = {
    db: { doc: p => wrap(fs.doc(where(p))), collection: p => wrap(fs.collection(where(p))) },
    user: { id: async () => user.uid },
    downloads: { async save({ filename, data }) {
      const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } }
  };
  window.claude = { use: async n => { await signedIn; return kit[n] || null; }, hot: { ready: f => signedIn.then(() => f({})), snapshot() {} } };

  window.jjakPrint = canvas => {
    document.getElementById('printer')?.remove();
    const f = document.createElement('iframe'); f.id = 'printer'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
    f.srcdoc = '<style>@page{size:A4 landscape;margin:0}html,body{margin:0}img{display:block;width:100vw;height:99.5vh;object-fit:contain;print-color-adjust:exact;-webkit-print-color-adjust:exact}</style><img>';
    f.onload = () => { const i = f.contentDocument.querySelector('img'); i.onload = () => { f.contentWindow.focus(); f.contentWindow.print(); }; i.src = canvas.toDataURL('image/png'); };
    document.body.append(f);
  };

  const WHY = {
    'auth/popup-blocked': '로그인 창이 막혔어요. 주소창 오른쪽에서 팝업을 허용하고 다시 눌러 주세요.',
    'auth/popup-closed-by-user': '로그인 창이 닫혔어요. 다시 눌러 주세요.', 'auth/cancelled-popup-request': '',
    'auth/unauthorized-domain': '이 주소는 아직 로그인이 허용되지 않았어요. 사이트 관리자에게 알려 주세요.',
    'auth/network-request-failed': '인터넷 연결을 확인하고 다시 눌러 주세요.'
  };
  document.addEventListener('DOMContentLoaded', () => {
    const gate = document.getElementById('gate'), why = document.getElementById('why'), me = document.getElementById('me');
    document.getElementById('login').onclick = async () => {
      why.textContent = '';
      const g = new firebase.auth.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' });
      try { await auth.signInWithPopup(g); } catch (e) { why.textContent = WHY[e.code] ?? '로그인하지 못했어요. 잠시 뒤 다시 해 주세요.'; }
    };
    document.getElementById('logout').onclick = () => auth.signOut();
    auth.onAuthStateChanged(u => {
      if (user && (!u || u.uid !== user.uid)) return location.reload();
      gate.dataset.ready = 1; gate.hidden = !!u; me.hidden = !u;
      if (u && !user) { user = u; document.getElementById('mail').textContent = u.email || u.displayName || ''; open(); }
    });
  });
})();
