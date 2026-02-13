type DocData = Record<string, any>;

const store = new Map<string, Map<string, DocData>>();
const apps: any[] = [];

const getCollectionMap = (name: string) => {
  if (!store.has(name)) {
    store.set(name, new Map());
  }
  return store.get(name)!;
};

const applyUpdate = (current: DocData, update: DocData) => {
  Object.keys(update).forEach((key) => {
    const value = update[key];
    if (value && value.__op === "inc") {
      const currentValue = typeof current[key] === "number" ? current[key] : 0;
      current[key] = currentValue + value.n;
    } else {
      current[key] = value;
    }
  });
};

const makeDocRef = (collectionName: string, id: string) => ({
  id,
  get: async () => {
    const map = getCollectionMap(collectionName);
    const data = map.get(id);
    return {
      exists: Boolean(data),
      data: () => data
    };
  },
  set: async (data: DocData) => {
    const map = getCollectionMap(collectionName);
    map.set(id, data);
  },
  update: async (data: DocData) => {
    const map = getCollectionMap(collectionName);
    const current = map.get(id) || {};
    applyUpdate(current, data);
    map.set(id, current);
  }
});

type Filter = { field: string; op: string; value: any };
type Order = { field: string; direction: "asc" | "desc" };

const makeQuery = (
  collectionName: string,
  filters: Filter[] = [],
  orders: Order[] = [],
  limitCount?: number
) => {
  const where = (field: string, op: string, value: any) =>
    makeQuery(collectionName, [...filters, { field, op, value }], orders, limitCount);

  const orderBy = (field: string, direction: "asc" | "desc" = "asc") =>
    makeQuery(collectionName, filters, [...orders, { field, direction }], limitCount);

  const limit = (count: number) =>
    makeQuery(collectionName, filters, orders, count);

  const get = async () => {
    const map = getCollectionMap(collectionName);
    let items = Array.from(map.entries()).map(([id, data]) => ({ id, data }));

    filters.forEach((filter) => {
      if (filter.op === "==") {
        items = items.filter((item) => item.data[filter.field] === filter.value);
      }
      if (filter.op === "in") {
        const list = Array.isArray(filter.value) ? filter.value : [];
        items = items.filter((item) => list.includes(item.data[filter.field]));
      }
    });

    orders.forEach((order) => {
      items.sort((a, b) => {
        const aValue = a.data[order.field];
        const bValue = b.data[order.field];
        if (aValue === bValue) return 0;
        if (aValue === undefined) return 1;
        if (bValue === undefined) return -1;
        return order.direction === "desc" ? bValue - aValue : aValue - bValue;
      });
    });

    if (typeof limitCount === "number") {
      items = items.slice(0, limitCount);
    }

    return {
      docs: items.map((item) => ({
        data: () => item.data
      }))
    };
  };

  return { where, orderBy, limit, get };
};

const firestoreInstance = {
  collection: (name: string) => {
    const base = makeQuery(name);
    return {
      doc: (id: string) => makeDocRef(name, id),
      where: base.where,
      orderBy: base.orderBy,
      limit: base.limit,
      get: base.get
    };
  },
  runTransaction: async (fn: any) => {
    const transaction = {
      get: async (docRef: any) => docRef.get(),
      set: async (docRef: any, data: DocData) => docRef.set(data),
      update: async (docRef: any, data: DocData) => docRef.update(data)
    };
    return fn(transaction);
  },
  settings: () => {}
};

const FieldValue = {
  serverTimestamp: () => new Date(),
  increment: (n: number) => ({ __op: "inc", n })
};

const Timestamp = {
  now: () => new Date()
};

const firestore = () => firestoreInstance;
(firestore as any).FieldValue = FieldValue;
(firestore as any).Timestamp = Timestamp;

const initializeApp = () => {
  if (apps.length === 0) {
    apps.push({});
  }
};

const resetMock = () => {
  store.clear();
  apps.length = 0;
};

const setMockData = (data: Record<string, Record<string, DocData>>) => {
  Object.keys(data).forEach((collectionName) => {
    const map = new Map<string, DocData>();
    Object.entries(data[collectionName]).forEach(([id, doc]) => {
      map.set(id, doc);
    });
    store.set(collectionName, map);
  });
};

let verifyIdToken = async (token: string) => ({ uid: token });
const auth = () => ({ verifyIdToken });
const setAuthMock = (fn: any) => {
  verifyIdToken = fn;
};

const admin = {
  apps,
  initializeApp,
  firestore,
  auth
};

(admin as any).__resetMock = resetMock;
(admin as any).__setMockData = setMockData;
(admin as any).__setAuthMock = setAuthMock;

export default admin;
export { apps, initializeApp, firestore };

const moduleAny = module as any;
moduleAny.exports = admin;
moduleAny.exports.default = admin;
moduleAny.exports.apps = apps;
moduleAny.exports.initializeApp = initializeApp;
moduleAny.exports.firestore = firestore;
moduleAny.exports.auth = auth;
