<template>
  <Headline
    :title="$t('InterfaceTransactionDetails.header')"
    parent="history"
  />
  <div class="overflow-auto w-full">
    <TransferDetail
      :color="ColorOption.GRAY"
      :title="$t('InterfaceTransactionDetails.transactionHash')"
      :description="state.transaction?.hash ?? notAvailable"
    />

    <TransferDetail
      :color="ColorOption.GRAY"
      :title="$t('InterfaceTransactionDetails.transactionID')"
      :description="state.transaction?.id ?? notAvailable"
    />

    <TransferDetail
      :color="ColorOption.BLUE"
      :title="$t('InterfaceTransactionDetails.operator')"
      :description="state.transaction?.operatorAccountId ?? notAvailable"
    />

    <TransferDetail
      :color="ColorOption.BLUE"
      :title="$t('InterfaceTransactionDetails.node')"
      :description="state.transaction?.nodeAccountId ?? notAvailable"
    />

    <TransferDetail
      :color="ColorOption.GRAY"
      :title="$t('InterfaceTransactionDetails.consensus')"
      :description="state.transaction?.consensusAt ? new Date(state.transaction.consensusAt).toString() : notAvailable"
    />

    <TransferDetail
      :color="state.transaction?.status === 'SUCCESS'? ColorOption.GREEN : ColorOption.CHARCOAL"
      :title="$t('InterfaceTransactionDetails.status')"
    >
      <img
        v-if="state.transaction?.status === 'SUCCESS'"
        class="mr-1.5 h-3 w-3"
        :src="checkmark"
        alt="green checkmark"
      >
      {{ formatType(state.transaction?.status) ?? notAvailable }}
    </TransferDetail>

    <TransferDetail
      :color="ColorOption.GRAY"
      :title="$t('InterfaceTransactionDetails.type')"
      :description="formatType(state.transaction?.type) ?? notAvailable"
    />

    <!-- If message exists on transaction, show message in blue, otherwise display 'not available' -->
    <TransferDetail
      :color="state.transaction?.message? ColorOption.BLUE : ColorOption.GRAY"
      :title="$t('InterfaceTransactionDetails.message')"
      :description="state.transaction?.message ?? notAvailable"
    />

    <TransferDetail
      :color="ColorOption.GRAY"
      :title="$t('InterfaceTransactionDetails.memo')"
      :description="state.transaction?.memo"
    />

    <TransferDetail
      :color="ColorOption.GRAY"
      :title="$t('InterfaceTransactionDetails.totalAmount')"
      :description="sumTransfers(state.transaction?.transfers, state.transaction?.fee) ?? notAvailable"
    />

    <TransferDetail
      :color="ColorOption.GRAY"
      :title="$t('InterfaceTransactionDetails.transactionFee')"
      :description="formatAmount(state.transaction?.fee) ?? notAvailable"
    />

    <div class="my-4">
      <TransactionDetail :transfers="state.transaction?.transfers ?? []" />
    </div>

    <div
      v-if="state.transaction != null"
      class="my-4 text-center"
    >
      <HashscanLink
        :id="state.transaction.consensusTimestamp"
        kind="transaction"
      >
        {{ $t("InterfaceTransactionDetails.hashscan") }}
      </HashscanLink>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive, nextTick } from "vue";
import { useI18n } from "vue-i18n";
import BigNumber from "bignumber.js";

import { useStore } from "../../store";
import { CryptoTransfer, Transfer } from "../../domain/CryptoTransfer";
import checkmark from "../../assets/icon_check_green.svg";
import Headline from "../../components/interface/Headline.vue";
import TransferDetail, {
  ColorOption,
} from "../../components/history/TransferDetail.vue";
import TransactionDetail from "../../components/history/TransactionDetail.vue";
import HashscanLink from "../../components/interface/HashscanLink.vue";

export default defineComponent({
  name: "TransferDetails",
  components: {
    Headline,
    TransferDetail,
    TransactionDetail,
    HashscanLink,
  },
  props: {
    transactionId: { type: String, required: true }
  },
  setup(props) {
    const store = useStore();
    const i18n = useI18n();

    const state = reactive({
      transaction: undefined as CryptoTransfer | undefined
    });

    const notAvailable = i18n.t("InterfaceTransactionDetails.not.available");
  
    nextTick(async()=> {
      try {
        state.transaction = await store.client?.getTransfer({ id: props.transactionId }) as CryptoTransfer;
      } catch {
        // the details stay "not available"
      }
    });

    function formatType(type: string | undefined): string | undefined {
      if(!type) return undefined;
      const words = type.split("_");
      let formatted = "";
      for(const i in words){
        formatted += words[i].charAt(0).toUpperCase() + words[i].slice(1).toLowerCase() + " ";
      }
      return formatted.trim();
    }

    function formatAmount(value: number | undefined): string | undefined {
      if(!value) return undefined;
      return `${parseFloat((value/Math.pow(10, 8)).toFixed(8))}ℏ`;
    }

    // The amount moved: what the accounts receive, without the fee that is
    // paid to the nodes and the network
    function sumTransfers(transfers: Transfer[] | undefined, fee: number | undefined): string | undefined {
      if(!transfers) return undefined;
      let sum = new BigNumber(0);
      for(const transfer of transfers){
        const amount = new BigNumber(transfer?.amount ?? 0);
        if(amount?.isGreaterThan(0)) sum = sum.plus(amount);
      }
      return formatAmount(BigNumber.maximum(sum.minus(fee ?? 0), 0).toNumber());
    }

    return {
      checkmark,
      ColorOption,
      state,
      notAvailable,
      formatType,
      formatAmount,
      sumTransfers,
    };
  },
});
</script>
