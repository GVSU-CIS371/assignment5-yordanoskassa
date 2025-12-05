<template>
  <div>
    <Beverage :isIced="beverageStore.currentTemp === 'Cold'" />
    <ul>
      <li>
        <template v-for="temp in beverageStore.temps" :key="temp">
          <label>
            <input
              type="radio"
              name="temperature"
              :id="`r${temp}`"
              :value="temp"
              v-model="beverageStore.currentTemp"
            />
            {{ temp }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="b in beverageStore.bases" :key="b.id">
          <label>
            <input
              type="radio"
              name="bases"
              :id="`r${b.id}`"
              :value="b"
              v-model="beverageStore.currentBase"
            />
            {{ b.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="s in beverageStore.syrups" :key="s.id">
          <label>
            <input
              type="radio"
              name="syrups"
              :id="`r${s.id}`"
              :value="s"
              v-model="beverageStore.currentSyrup"
            />
            {{ s.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="c in beverageStore.creamers" :key="c.id">
          <label>
            <input
              type="radio"
              name="creamers"
              :id="`r${c.id}`"
              :value="c"
              v-model="beverageStore.currentCreamer"
            />
            {{ c.name }}
          </label>
        </template>
      </li>
    </ul>
    
    <div id="auth-container" style="margin-bottom: 10px; text-align: center;">
      <div v-if="!beverageStore.user">
        <button @click="handleGoogleSignIn">Sign in with Google</button>
      </div>
      <div v-else>
        <p>Welcome, {{ beverageStore.user.displayName || beverageStore.user.email }}!</p>
        <button @click="handleSignOut">Sign out</button>
      </div>
      <div v-if="authMessage" style="margin-top: 10px; color: red;">
        {{ authMessage }}
      </div>
      <div v-if="beverageMessage" style="margin-top: 10px; color: green;">
        {{ beverageMessage }}
      </div>
    </div>
    
    <input 
      type="text" 
      placeholder="Beverage Name" 
      v-model="beverageStore.currentName"
    />
    <button 
      @click="handleMakeBeverage" 
      :disabled="!beverageStore.user"
    >
      🍺 Make Beverage
    </button>
  </div>
  <div id="beverage-container" style="margin-top: 20px" v-if="beverageStore.user">
    <h3 v-if="beverageStore.beverages.length > 0">Saved Beverages:</h3>
    <ul v-if="beverageStore.beverages.length > 0">
      <li v-for="beverage in beverageStore.beverages" :key="beverage.id">
        <label>
          <input
            type="radio"
            name="savedBeverages"
            :value="beverage"
            @change="beverageStore.showBeverage(beverage)"
          />
          {{ beverage.name }} ({{ beverage.base.name }}, {{ beverage.creamer.name }}, {{ beverage.syrup.name }})
        </label>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import Beverage from "./components/Beverage.vue";
import { useBeverageStore } from "./stores/beverageStore";
import { withGoogle, signOutUser, onAuthStateChanged, auth, User } from "./firebase";

const beverageStore = useBeverageStore();
const authMessage = ref("");
const beverageMessage = ref("");

const handleGoogleSignIn = async () => {
  try {
    authMessage.value = "";
    await withGoogle();
  } catch (error) {
    authMessage.value = "Error signing in with Google. Please try again.";
    console.error("Sign-in error:", error);
  }
};

const handleSignOut = async () => {
  try {
    authMessage.value = "";
    await signOutUser();
  } catch (error) {
    authMessage.value = "Error signing out. Please try again.";
    console.error("Sign-out error:", error);
  }
};

const handleMakeBeverage = async () => {
  beverageMessage.value = "";
  const result = await beverageStore.makeBeverage();
  beverageMessage.value = result;
  setTimeout(() => {
    beverageMessage.value = "";
  }, 3000);
};

onMounted(() => {
  onAuthStateChanged(auth, (user: User | null) => {
    beverageStore.setUser(user);
  });
});
</script>

<style lang="scss">
body,
html {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #6e4228;
  background: linear-gradient(to bottom, #6e4228 0%, #956f5a 100%);
}
ul {
  list-style: none;
}
</style>
