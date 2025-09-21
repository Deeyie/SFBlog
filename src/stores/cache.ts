import { defineStore } from "pinia";
import { ref } from "vue";


export const useCacheStore = defineStore("cache", () => {
    const searchHistory = ref<string[]>([])



    return {
        searchHistory
    };

}, { persist: { storage: localStorage } });