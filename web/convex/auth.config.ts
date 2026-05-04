// WorkOS AuthKit を Convex の JWT 認証プロバイダとして登録します。
// Convex バックエンドの環境変数 WORKOS_CLIENT_ID をダッシュボードか
// `npx convex env set WORKOS_CLIENT_ID <client_xxx>` で設定してください。
const clientId = process.env.WORKOS_CLIENT_ID ?? "";

export default {
  providers: [
    {
      domain: `https://api.workos.com/user_management/${clientId}`,
      applicationID: clientId,
    },
  ],
};
