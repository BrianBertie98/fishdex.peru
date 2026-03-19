import { LoginPanel } from "@/components/auth/login-panel";
import { AquariumBackdrop } from "@/components/fishdex/aquarium-backdrop";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <AquariumBackdrop />
      <div className="relative z-10 w-full">
        <LoginPanel />
      </div>
    </main>
  );
}
