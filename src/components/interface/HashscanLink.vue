<template>
  <a
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    class="font-medium text-andrea-blue hover:underline"
  >
    <slot />
  </a>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from "vue";

import { useStore } from "../../store";
import { hashscanUrl } from "../../utils/mirror-node";

// A link to the page of an account, transaction or token on HashScan
export default defineComponent({
  name: "HashscanLink",
  props: {
    kind: {
      type: String as PropType<"account" | "transaction" | "token">,
      required: true,
    },
    id: { type: String, required: true },
  },
  setup(props) {
    const store = useStore();

    const href = computed(() => hashscanUrl(store.network, props.kind, props.id));

    return { href };
  },
});
</script>
