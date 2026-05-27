import { Expense } from '../types';

interface CommentContext {
  amount: number;
  label: string;
  monthlyTotal: number;
  monthlyCount: number;
  prevMonthTotal?: number;
}

const encourageMessages = [
  '記録えらい！ちゃんと把握できてるね✨',
  'グッジョブ！記録の習慣、続けてこ💪',
  'ナイス記録！自分のお金、自分で管理できてる😊',
  'えらい！記録してくれてありがとう🌸',
  'いい調子！記録続けると月末に驚くよ📊',
];

const highSpendMessages = [
  'ちょっと待って、今月もうこんなに使ってるよ？大丈夫？💦',
  '今月けっこうペース早めかも…残り気をつけてね🌿',
  'うーん、今月は使いすぎかも。少しセーブしてみよっか？',
  '今月の合計、なかなかの金額になってきたね😅 残り日数も確認してみて！',
];

const midSpendMessages = [
  '今月もいい感じで使えてるね！このペースで行こ🎵',
  'バランスよく使えてるよ！このまま続けよう✨',
  '今月の使い方、なかなかいいんじゃない？😄',
];

const lowSpendMessages = [
  '今月はかなり節約できてるね！すごい✨',
  'おお、今月は少なめ！何かいいことあった？🌟',
  'セーブ上手！このまま月末まで頑張ろ💪',
];

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateComment(ctx: CommentContext): string {
  const { amount, label, monthlyTotal, monthlyCount } = ctx;

  // 高額単発（5000円以上）
  if (amount >= 5000) {
    return `${label}に${amount.toLocaleString()}円！ちょっと大きい出費だったね。今月の合計は${monthlyTotal.toLocaleString()}円になったよ💸`;
  }

  // 今月の合計が多い（30000円以上）
  if (monthlyTotal >= 30000) {
    return getRandom(highSpendMessages);
  }

  // 今月の合計が中程度（10000〜30000円）
  if (monthlyTotal >= 10000) {
    return getRandom(midSpendMessages);
  }

  // 今月の合計が少ない
  if (monthlyTotal < 5000 && monthlyCount >= 3) {
    return getRandom(lowSpendMessages);
  }

  // 初回記録
  if (monthlyCount === 1) {
    return `今月最初の記録！${amount.toLocaleString()}円ね。これからも続けてこ🌱`;
  }

  // 通常
  return getRandom(encourageMessages);
}

export function generateMonthlyComment(
  expenses: Expense[],
  total: number,
  prevTotal?: number
): string {
  if (expenses.length === 0) {
    return '今月はまだ記録がないよ！使ったらすぐ記録してね📝';
  }

  if (prevTotal !== undefined) {
    if (total < prevTotal) {
      const diff = prevTotal - total;
      return `先月より${diff.toLocaleString()}円少ない！じぶん、なかなかやるじゃん✨`;
    } else if (total > prevTotal * 1.3) {
      const diff = total - prevTotal;
      return `先月より${diff.toLocaleString()}円多いね💦 何か大きな出費があった？`;
    }
  }

  if (total >= 30000) {
    return `今月は合計${total.toLocaleString()}円。ちょっと多めかも？来月はもう少しセーブできたらいいね🌙`;
  }

  if (total >= 15000) {
    return `今月は合計${total.toLocaleString()}円。まあまあいい感じ！このペースで行こ😊`;
  }

  return `今月は合計${total.toLocaleString()}円。節約上手！来月も頑張ろ🎉`;
}
