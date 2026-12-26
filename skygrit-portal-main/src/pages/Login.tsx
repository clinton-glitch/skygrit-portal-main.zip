import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import plane from "../assets/login-plane.jpg";
import skygrit from "../assets/skygrit-logo.png";
import { Eye, EyeOff } from "lucide-react";
import { Button, Input, Labeled } from "../components/ui";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [help, setHelp] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    navigate("/dashboard");
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[34.6%_1fr]">
      <main className="flex items-center justify-center px-6 py-12">
        <form onSubmit={submit} className="w-full max-w-[416px]">
          <img src={skygrit} alt="Skygrit" className="h-[58px]" />
          <h1 className="mt-9 text-[32px] leading-10 font-semibold">Log in to Skygrit</h1>
          <p className="mt-1.5 text-muted">Enter your work email and password to continue.</p>
          <div className="mt-9 space-y-6">
            <Input label="Email" type="email" autoComplete="username" placeholder="name@airline.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <div className="relative">
              <button type="button" onClick={() => setHelp(!help)} aria-expanded={help} className="absolute top-0 right-0 font-medium text-brand hover:underline">Forgot password?</button>
              <Labeled label="Password">{(id) => (
                <span className="relative block">
                  <input id={id} type={show ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 w-full rounded-lg border border-[#d9dde1] px-4 pr-12 placeholder:text-[#7a8287] focus:border-brand focus:ring-1 focus:ring-brand focus:outline-none" />
                  <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-ink-2">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
                </span>)}
              </Labeled>
              {help && <p className="mt-2 text-[13px] text-ink-2">Please ask your Skygrit administrator to reset your password.</p>}
            </div>
          </div>
          <Button type="submit" look="primary" disabled={!email || !password} className="mt-8 h-14 w-full text-base">Log in</Button>
        </form>
      </main>
      <div className="relative m-4 hidden overflow-hidden rounded-2xl bg-navy lg:block">
        <img src={plane} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-navy/90 to-transparent" />
        <p className="absolute bottom-12 left-12 max-w-lg text-[40px] leading-[46px] font-medium text-white">Revolutionizing <span className="whitespace-nowrap">Post-Booking</span> Airline Experience</p>
      </div>
    </div>
  );
}
