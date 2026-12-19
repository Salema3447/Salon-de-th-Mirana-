/* db.js : où sont stockés les avis, nouveautés et commandes.
   - Firebase renseigné dans config.js  -> données partagées entre tous les visiteurs
   - Firebase vide                      -> « mode démo » : données gardées dans ce navigateur seulement */
(function () {
  "use strict";

  const cfg = window.FIREBASE_CONFIG || {};
  const useFirebase = typeof cfg.apiKey === "string" && cfg.apiKey.trim() !== "";

  /* ---------- Mode démo (navigateur) ---------- */
  const local = {
    mode: "local",
    read(n) {
      try { return JSON.parse(localStorage.getItem("mirana_" + n)) || []; } catch (e) { return []; }
    },
    write(n, v) {
      try { localStorage.setItem("mirana_" + n, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ }
    },
    async list(n) { return this.read(n).sort((a, b) => b.createdAt - a.createdAt); },
    async add(n, data) {
      const id = "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const all = this.read(n);
      all.push(Object.assign({}, data, { id, createdAt: Date.now() }));
      this.write(n, all);
      return id;
    },
    async remove(n, id) { this.write(n, this.read(n).filter((x) => x.id !== id)); },
    async update(n, id, patch) {
      this.write(n, this.read(n).map((x) => (x.id === id ? Object.assign({}, x, patch) : x)));
    }
  };

  /* ---------- Mode partagé (Firebase) ---------- */
  let fb = null;
  async function init() {
    if (fb) return fb;
    const base = "https://www.gstatic.com/firebasejs/10.12.2/";
    const [appMod, fs, authMod] = await Promise.all([
      import(base + "firebase-app.js"),
      import(base + "firebase-firestore.js"),
      import(base + "firebase-auth.js")
    ]);
    const app = appMod.initializeApp(cfg);
    fb = { fs, authMod, db: fs.getFirestore(app), au: authMod.getAuth(app) };
    return fb;
  }

  const remote = {
    mode: "firebase",
    async list(n) {
      const { fs, db } = await init();
      const q = fs.query(fs.collection(db, n), fs.orderBy("createdAt", "desc"), fs.limit(100));
      const snap = await fs.getDocs(q);
      return snap.docs.map((d) => {
        const v = d.data();
        const t = v.createdAt && v.createdAt.toMillis ? v.createdAt.toMillis() : Date.now();
        return Object.assign({}, v, { id: d.id, createdAt: t });
      });
    },
    async add(n, data) {
      const { fs, db } = await init();
      const ref = await fs.addDoc(fs.collection(db, n), Object.assign({}, data, { createdAt: fs.serverTimestamp() }));
      return ref.id;
    },
    async remove(n, id) {
      const { fs, db } = await init();
      await fs.deleteDoc(fs.doc(db, n, id));
    },
    async update(n, id, patch) {
      const { fs, db } = await init();
      await fs.updateDoc(fs.doc(db, n, id), patch);
    }
  };

  const backend = useFirebase ? remote : local;

  const auth = useFirebase
    ? {
        async signIn(email, password) {
          const f = await init();
          await f.authMod.signInWithEmailAndPassword(f.au, email, password);
        },
        async signOut() {
          const f = await init();
          await f.authMod.signOut(f.au);
        },
        async onChange(cb) {
          const f = await init();
          f.authMod.onAuthStateChanged(f.au, cb);
        }
      }
    : {
        async signIn() {},
        async signOut() {},
        async onChange(cb) { cb({ email: "démo" }); }
      };

  const collection = (n) => ({
    list: () => backend.list(n),
    add: (d) => backend.add(n, d),
    remove: (id) => backend.remove(n, id),
    update: (id, p) => backend.update(n, id, p)
  });

  window.DB = {
    mode: backend.mode,
    reviews: collection("reviews"),
    news: collection("news"),
    orders: collection("orders"),
    auth
  };
})();
