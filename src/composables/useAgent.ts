import { ref } from 'vue';
import { processUserQuery } from '../agentService';

export function useAgent() {
  const isThinking = ref(false);

  async function askAgent(query: string, totalRevenue: number, team: any[]) {
    isThinking.value = true;
    try {
      const result = await processUserQuery(query, totalRevenue, team);
      return result;
    } catch (e) {
      console.error('Agent service error', e);
      return { answer: 'Σφάλμα στην επεξεργασία του αιτήματος.' };
    } finally {
      isThinking.value = false;
    }
  }

  return { isThinking, askAgent };
}
