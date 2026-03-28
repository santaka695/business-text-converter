import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            ビジネスメール文体変換
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            パスワードを入力してログインしてください。
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
