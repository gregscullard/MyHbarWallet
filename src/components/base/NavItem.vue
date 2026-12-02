<template>
  <component
    :is="navItemComponent"
    :class="[
      'px-4 py-3 my-0.5 rounded-sm flex items-center cursor-pointer outline-hidden focus-visible:ring-2 ring-bright-navy-blue hover:bg-lynx-white dark:hover:bg-black-out',
      {
        'bg-first-snow! dark:bg-midnight-express! text-bright-navy-blue':
          isActive,
      },
      { 'text-argent  ': !isActive },
    ]"
    :href="href"
    :to="to"
    tabindex="0"
    @mouseover="mouseOver"
    @mouseleave="mouseLeave"
  >
    <img
      v-if="isActive && activeIcon != null"
      class="object-contain h-6 my-px mr-4 w-7"
      :src="activeIcon"
    >
    <img
      v-else-if="icon != null"
      class="object-contain h-6 my-px mr-4 w-7"
      :src="icon"
    >
    <div v-else />

    <div class="flex-1 font-medium">
      {{ text }}
    </div>
  </component>
</template>

<script lang="ts">
import { useMediaQuery } from "@vueuse/core";
import { computed, defineComponent, PropType, ref, Ref, toRef } from "vue";
import { RouteLocationRaw, useLink } from "vue-router";

export default defineComponent({
  name: "NavItem",
  props: {
    icon: { type: String, default: null },
    activeIcon: { type: String, default: null },
    text: { type: String, required: true },
    href: { type: String, default: null },
    to: {
      type: [String, Object] as PropType<RouteLocationRaw>,
      default: null,
    },
    highlightActive: { type: Boolean, default: true },
  },
  setup(props) {
    const lg = useMediaQuery("(min-width: 1024px)");
    const isMouseOver = ref(false);

    const navItemComponent =
            props.to != null ? "router-link" : props.href != null ? "a" : "div";

    // useLink uses inject(), so it has to be called in setup and not from
    // inside a computed, where it can run outside of a component
    const link =
      props.to != null
        ? useLink({ to: toRef(props, "to") as Ref<RouteLocationRaw> })
        : null;

    const isActive = computed(() => {
      if (!props.highlightActive) {
        return false;
      }

      return link != null ? link.isActive.value : false;
    });

    function mouseOver() {
      isMouseOver.value = true;
    }

    function mouseLeave() {
      isMouseOver.value = false;
    }

    return {
      mouseOver,
      mouseLeave,
      navItemComponent,
      isActive,
      isMouseOver,
      lg,
    };
  },
});
</script>
