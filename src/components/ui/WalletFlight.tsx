import { motion } from "framer-motion";
import type { WalletCoins } from "../../core/data/types";
import { coinStacks } from "../../core/economy";
import { CoinStack } from "./Money";

export function walletFlight(
  coins: WalletCoins,
  source: Element,
  wallet: Element,
) {
  const from = source.getBoundingClientRect();
  const to = wallet.getBoundingClientRect();
  return {
    coins,
    x: from.left + from.width / 2,
    y: from.top + from.height / 2,
    endX: to.left + to.width / 2,
    endY: to.top + to.height / 2,
  };
}

export function WalletFlight({
  flight,
}: {
  flight: ReturnType<typeof walletFlight>;
}) {
  const { coins, x, y, endX, endY } = flight;
  return coinStacks(coins).map((stack, i, all) => {
    const offset = (i - (all.length - 1) / 2) * 42;
    return (
      <motion.div
        key={i}
        aria-hidden
        className="wallet-flight"
        data-value={stack.value}
        initial={{ x, y }}
        animate={{
          x: [x, x + offset, endX],
          y: [y, y - 55, endY],
          scale: [0.5, 1, 0.35],
          opacity: [1, 1, 0],
        }}
        transition={{ duration: 0.58, times: [0, 0.38, 1] }}
      >
        <CoinStack {...stack} />
      </motion.div>
    );
  });
}
