<template>
  <div class="agent-widget glass-panel">
    <h3 class="title">AI Manager Assistant</h3>
    <div class="chat-window" ref="chatContainer">
      <div v-for="(msg, idx) in messages" :key="idx" :class="['msg', msg.role]">
        <span class="role">{{ msg.role }}:</span>
        <span class="content" v-html="msg.content"></span>
      </div>
    </div>
    <form @submit.prevent="sendMessage" class="input-area">
      <input v-model="userInput" placeholder="Ask the manager..." />
      <button type="submit" :disabled="isSending">Send</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, nextTick } from 'vue';
import { useAgent } from '../composables/useAgent';

const emit = defineEmits(['execute']);

const props = defineProps({
  totalRevenue: { type: Number, required: true },
  team: { type: Array as () => any[], required: true },
});

const { askAgent, isThinking } = useAgent();

const messages = reactive<Array<{ role: string; content: string }>>([
  { role: 'assistant', content: 'Γειά σου! Είμαι ο έξυπνος manager. Πώς μπορώ να βοηθήσω;' },
]);

const userInput = ref('');
const isSending = ref(false);
const chatContainer = ref<HTMLElement | null>(null);

watch(isThinking, async (val) => {
  if (!val) await nextTick();
});

async function sendMessage() {
  if (!userInput.value.trim()) return;
  const query = userInput.value.trim();
  messages.push({ role: 'user', content: query });
  userInput.value = '';
  isSending.value = true;
  try {
    const result = await askAgent(query, props.totalRevenue, props.team);
    if (result && result.action) {
      // Emit structured command to parent (App.vue) for handling
      emit('execute', result);
      // Also show a short acknowledgment in chat
      messages.push({ role: 'assistant', content: `Executing: <code>${result.action}</code>` });
    } else if (result && result.answer) {
      messages.push({ role: 'assistant', content: result.answer });
    } else {
      messages.push({ role: 'assistant', content: 'Δεν κατάλαβα. Παρακαλώ δοκιμάστε ξανά.' });
    }
  } catch (e) {
    messages.push({ role: 'assistant', content: 'Σφάλμα κατά την επικοινωνία με τον agent.' });
  } finally {
    isSending.value = false;
    await nextTick();
    scrollToBottom();
  }
}

function scrollToBottom() {
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight;
  }
}
</script>

<style scoped>
.agent-widget {
  flex: 1;
  display: flex;
  flex-direction: column;
  max-height: 600px;
  padding: 1rem;
}
.title { margin-bottom: 0.5rem; color: var(--text-primary); }
.chat-window {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
  background: rgba(0,0,0,0.2);
  border-radius: 8px;
  margin-bottom: 0.5rem;
}
.msg { margin: 0.3rem 0; }
.msg.user { color: var(--accent-primary); }
.msg.assistant { color: var(--text-muted); }
.input-area { display: flex; gap: 0.5rem; }
input { flex: 1; padding: 0.4rem; border-radius: 6px; border: none; }
button { padding: 0.4rem 0.8rem; background: var(--accent-primary); color: #fff; border:none; border-radius:6px; cursor:pointer; }
button:disabled { opacity:0.5; cursor:not-allowed; }
</style>
