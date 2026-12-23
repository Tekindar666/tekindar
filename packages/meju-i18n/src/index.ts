export const locales = ["en", "zh-CN"] as const;
export type Locale = (typeof locales)[number];
export const localeCookie = "meju-locale";
export const languageNames: Record<Locale, string> = { en: "English", "zh-CN": "简体中文" };

export function isLocale(value: unknown): value is Locale {
  return locales.some((locale) => locale === value);
}

export function detectLocale(preferences: readonly string[]): Locale {
  for (const preference of preferences) {
    const language = preference.trim().split("-")[0].toLowerCase();
    if (language === "zh") return "zh-CN";
    if (language === "en") return "en";
  }
  return "en";
}

const en = {
  language: "Language",
  settings: "Settings",
  account: "Account",
  loadingAccount: "Loading account",
  signedIn: "Signed in",
  manageAccount: "Tap your profile to manage your account.",
  accountManagementInBuild: "Profile management is available in the installed Meju app.",
  openingAuth: "Waiting for authentication…",
  authError: "Unable to complete authentication. Please try again.",
  connectingAccount: "Connecting to your recipe account…",
  connectedAccount: "Connected to your recipe account.",
  accountConnectionError:
    "Signed in to Clerk, but not connected to Convex. Check your connection and the Convex JWT configuration.",
  signOut: "Sign out",
  signingOut: "Signing out…",
  signOutError: "Unable to sign out. Please try again.",
  signInToSave: "Sign in to save and access your recipes.",
  createAccount: "Create account",
  signInToAccess: "Sign in to access your recipes",
  accountSettingsHint: "You can sign in or create an account in Settings.",
  goToSettings: "Go to Settings",
  addIngredient: "Add ingredient",
  languageSaveError: "Unable to save your language. Please try again.",
  languageLoadError: "Unable to load your saved language. Please select it again.",
  navigation: "Main navigation",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  recipes: "Recipes",
  create: "Create",
  about: "About",
  signIn: "Sign in",
  signInPrompt: "to view your recipes.",
  loading: "Loading…",
  searchRecipes: "Search recipes",
  searchPlaceholder: "Search for recipe or ingredient",
  searchingRecipes: "Searching all recipes…",
  loadingRecipes: "Loading recipes…",
  noMatches: "No matching recipes. Try another name or ingredient.",
  noRecipes: "No recipes yet.",
  createFirst: "Create your first recipe",
  loadMore: "Load more recipes",
  loadingRecipe: "Loading recipe…",
  notFound: "Recipe not found",
  allRecipes: "← All recipes",
  backToRecipe: "← Back to recipe",
  ingredients: "Ingredients",
  instructions: "Instructions",
  nutrition: "Nutrition",
  showNutrition: "Show nutrition",
  hideNutrition: "Hide nutrition",
  calories: "Calories",
  protein: "Protein",
  fat: "Fat",
  kcal: "kcal",
  grams: "g",
  caloriesPlaceholder: "Calories in kcal",
  proteinPlaceholder: "Protein in g",
  fatPlaceholder: "Fat in g",
  recipeName: "Recipe name",
  ingredientName: "Ingredient name",
  ingredientPlaceholder: "Ingredient",
  ingredientAmount: "Amount",
  ingredientAmountPlaceholder: "Amount (optional)",
  tags: "Tags",
  tagName: "Tag",
  tagPlaceholder: "Tag, add with Enter",
  filterByTag: "Filter by tag",
  allTags: "All tags",
  noTaggedRecipes: "No recipes with this tag.",
  pantry: "Pantry",
  pantryItemName: "Pantry item",
  pantryPlaceholder: "Ingredient you have, add with Enter",
  loadingPantry: "Loading pantry…",
  pantryEmpty: "Your pantry is empty. Add the ingredients you have at home.",
  removePantryItem: "Remove",
  pantryAddError: "Could not add the item. Please try again.",
  pantryRemoveError: "Could not remove the item. Please try again.",
  canMake: "Sort",
  checkingPantry: "Checking recipes against your pantry…",
  canMakeEmptyPantry: "Your pantry is empty.",
  addPantryItems: "Add what you have at home",
  noCanMake: "No recipes use anything in your pantry.",
  inPantry: "in pantry",
  notInPantry: "not in pantry",
  saveRecipe: "Save recipe",
  editRecipe: "Edit recipe",
  saveChanges: "Save changes",
  saving: "Saving…",
  cancel: "Cancel",
  saveError: "Could not save recipe. Please try again.",
  recipeNameRequired: "Recipe name cannot be empty.",
  invalidNutrition: "Nutrition values must be non-negative numbers.",
  loadError: "Couldn’t load this recipe",
  loadErrorDetail: "The link may be invalid, or there may be a connection problem.",
  tryAgain: "Try again",
  aboutTitle: "About Meju",
  aboutIntro: "A quiet place to keep the recipes you want to cook again.",
  aboutBody:
    "Save ingredients, write down the steps, and add nutrition details when you have them. Your recipes stay together, ready for the next time you’re deciding what to make.",
  mobileTagline: "MEJU · COOK WITH WHAT YOU HAVE",
  mobileHeading: "Good food starts with what’s in your kitchen.",
  mobileBody: "Find something good to cook from the ingredients you already have.",
  mobileComingSoon: "Your recipe collection is coming to mobile soon.",
};

export type Messages = Record<keyof typeof en, string>;
const zh: Messages = {
  language: "语言",
  settings: "设置",
  account: "账户",
  loadingAccount: "正在加载账户",
  signedIn: "已登录",
  manageAccount: "点击头像管理你的账户。",
  accountManagementInBuild: "请在安装的 Meju 应用中管理个人资料。",
  openingAuth: "正在等待身份验证…",
  authError: "无法完成身份验证，请重试。",
  connectingAccount: "正在连接你的食谱账户…",
  connectedAccount: "已连接到你的食谱账户。",
  accountConnectionError: "已登录 Clerk，但未连接到 Convex。请检查网络连接和 Convex JWT 配置。",
  signOut: "退出登录",
  signingOut: "正在退出…",
  signOutError: "无法退出登录，请重试。",
  signInToSave: "登录以保存和查看你的食谱。",
  createAccount: "创建账户",
  signInToAccess: "登录以查看你的食谱",
  accountSettingsHint: "你可以在设置中登录或创建账户。",
  goToSettings: "前往设置",
  addIngredient: "添加食材",
  languageSaveError: "无法保存语言设置，请重试。",
  languageLoadError: "无法加载已保存的语言，请重新选择。",
  navigation: "主导航",
  openMenu: "打开菜单",
  closeMenu: "关闭菜单",
  recipes: "食谱",
  create: "新建",
  about: "关于",
  signIn: "登录",
  signInPrompt: "以查看你的食谱。",
  loading: "加载中…",
  searchRecipes: "搜索食谱",
  searchPlaceholder: "搜索食谱或食材",
  searchingRecipes: "正在搜索所有食谱…",
  loadingRecipes: "正在加载食谱…",
  noMatches: "没有找到匹配的食谱，请试试其他名称或食材。",
  noRecipes: "还没有食谱。",
  createFirst: "创建你的第一份食谱",
  loadMore: "加载更多食谱",
  loadingRecipe: "正在加载食谱…",
  notFound: "未找到食谱",
  allRecipes: "← 所有食谱",
  backToRecipe: "← 返回食谱",
  ingredients: "食材",
  instructions: "做法",
  nutrition: "营养信息",
  showNutrition: "显示营养信息",
  hideNutrition: "隐藏营养信息",
  calories: "热量",
  protein: "蛋白质",
  fat: "脂肪",
  kcal: "千卡",
  grams: "克",
  caloriesPlaceholder: "热量（千卡）",
  proteinPlaceholder: "蛋白质（克）",
  fatPlaceholder: "脂肪（克）",
  recipeName: "食谱名称",
  ingredientName: "食材名称",
  ingredientPlaceholder: "食材",
  ingredientAmount: "用量",
  ingredientAmountPlaceholder: "用量（可选）",
  tags: "标签",
  tagName: "标签",
  tagPlaceholder: "输入标签，按回车添加",
  filterByTag: "按标签筛选",
  allTags: "全部标签",
  noTaggedRecipes: "没有带此标签的食谱。",
  pantry: "食材库",
  pantryItemName: "食材",
  pantryPlaceholder: "输入家里有的食材，按回车添加",
  loadingPantry: "正在加载食材库…",
  pantryEmpty: "食材库还是空的，添加家里现有的食材吧。",
  removePantryItem: "移除",
  pantryAddError: "无法添加食材，请重试。",
  pantryRemoveError: "无法移除食材，请重试。",
  canMake: "排序",
  checkingPantry: "正在根据食材库匹配食谱…",
  canMakeEmptyPantry: "食材库还是空的。",
  addPantryItems: "添加家里现有的食材",
  noCanMake: "没有食谱用到食材库里的食材。",
  inPantry: "食材库里有",
  notInPantry: "食材库里没有",
  saveRecipe: "保存食谱",
  editRecipe: "编辑食谱",
  saveChanges: "保存修改",
  saving: "保存中…",
  cancel: "取消",
  saveError: "无法保存食谱，请重试。",
  recipeNameRequired: "食谱名称不能为空。",
  invalidNutrition: "营养数值必须是非负数。",
  loadError: "无法加载这份食谱",
  loadErrorDetail: "链接可能无效，或网络连接出现问题。",
  tryAgain: "重试",
  aboutTitle: "关于 Meju",
  aboutIntro: "一个安静收藏食谱的地方，留住你想再次烹饪的美味。",
  aboutBody:
    "保存食材，记下做法，也可以补充营养信息。把食谱收在一起，下次不知道做什么时，随时翻阅。",
  mobileTagline: "MEJU · 用手边的食材做好饭",
  mobileHeading: "美味，从厨房里已有的食材开始。",
  mobileBody: "用家里现有的食材，找到值得一做的美味。",
  mobileComingSoon: "你的食谱收藏即将登陆移动端。",
};

export const messages: Record<Locale, Messages> = { en, "zh-CN": zh };

export function matchingRecipes(locale: Locale, count: number): string {
  const formatted = new Intl.NumberFormat(locale).format(count);
  return locale === "zh-CN"
    ? `找到 ${formatted} 份食谱`
    : `${formatted} matching ${count === 1 ? "recipe" : "recipes"}`;
}

export function ingredientsAtHome(locale: Locale, have: number, total: number): string {
  const formatter = new Intl.NumberFormat(locale);
  const format = (value: number) => formatter.format(value);
  return locale === "zh-CN"
    ? `家里有 ${format(have)}/${format(total)} 样`
    : `${format(have)} of ${format(total)} at home`;
}

export function nonNegativeNumber(locale: Locale, label: string): string {
  return locale === "zh-CN" ? `${label}必须是非负数。` : `${label} must be a non-negative number.`;
}

export function formatRecipeDate(locale: Locale, timestamp: number): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(timestamp);
}
