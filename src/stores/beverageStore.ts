import { defineStore } from "pinia";
import {
  BaseBeverageType,
  CreamerType,
  SyrupType,
  BeverageType,
} from "../types/beverage";
import tempretures from "../data/tempretures.json";
import { db, User } from "../firebase.ts";
import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  onSnapshot,
  Unsubscribe,
} from "firebase/firestore";

export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    user: null as User | null,
    temps: tempretures,
    currentTemp: tempretures[0],
    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,
    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,
    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
    unsubscribe: null as Unsubscribe | null,
  }),

  actions: {
    async init() {
      try {
        const basesSnapshot = await getDocs(collection(db, "bases"));
        this.bases = basesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as BaseBeverageType));

        const creamersSnapshot = await getDocs(collection(db, "creamers"));
        this.creamers = creamersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as CreamerType));

        const syrupsSnapshot = await getDocs(collection(db, "syrups"));
        this.syrups = syrupsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as SyrupType));

        this.currentBase = this.bases[0] || null;
        this.currentCreamer = this.creamers[0] || null;
        this.currentSyrup = this.syrups[0] || null;

      } catch (error) {
        console.error("Error initializing store:", error);
      }
    },

    setUser(user: User | null) {
      if (this.unsubscribe) {
        this.unsubscribe();
        this.unsubscribe = null;
      }

      this.user = user;
      this.beverages = [];
      this.currentBeverage = null;

      if (user) {
        const q = query(collection(db, "beverages"), where("userId", "==", user.uid));
        this.unsubscribe = onSnapshot(q, (snapshot) => {
          this.beverages = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as BeverageType));

          if (this.currentBeverage) {
            const updatedBeverage = this.beverages.find(b => b.id === this.currentBeverage?.id);
            this.currentBeverage = updatedBeverage || null;
          }
        });
      }
    },

    async makeBeverage(): Promise<string> {
      if (!this.user) {
        return "No user logged in, please sign in first.";
      }

      if (!this.currentBase || !this.currentCreamer || !this.currentSyrup || !this.currentName.trim()) {
        return "Please complete all beverage options and the name before making a beverage.";
      }

      try {
        const beverageId = `${this.user.uid}_${Date.now()}`;
        const newBeverage: Omit<BeverageType, 'id'> = {
          name: this.currentName,
          base: this.currentBase,
          creamer: this.currentCreamer,
          syrup: this.currentSyrup,
          temp: this.currentTemp,
          userId: this.user.uid,
          createdAt: new Date().toISOString()
        };

        await addDoc(collection(db, "beverages"), {
          ...newBeverage,
          id: beverageId
        });

        this.beverages.push({
          id: beverageId,
          ...newBeverage
        } as BeverageType);

        this.currentName = "";
        
        return `Beverage ${newBeverage.name} made successfully!`;
      } catch (error) {
        console.error("Error saving beverage:", error);
        return "Error creating beverage. Please try again.";
      }
    },

    showBeverage(beverage: BeverageType) {
      this.currentBeverage = beverage;
      this.currentBase = beverage.base;
      this.currentCreamer = beverage.creamer;
      this.currentSyrup = beverage.syrup;
      this.currentTemp = beverage.temp;
    },
  },
});
