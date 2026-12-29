import Link from "next/link";
import { getSite } from "@/lib/store";
import { ArrowNE } from "./icons";

const G5_BODY =
  "Tell us which animals you feed and what they need. Speak with our nutrition team about a formulation tailored to their daily ration.";

/** Enquiry panel for sub-categories with no products yet (copy: G5). */
export default async function Consult({ topic, body }: { topic: string; empty?: boolean; body?: string }) {
  const { contact, consultPanel: cp } = await getSite();
  return (
    <section className="bg-teal text-white">
      <div className="wrap grid gap-10 py-[clamp(56px,7vw,120px)] md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="label text-white/70">{cp.kicker}</p>
          <h2 className="mt-6 text-[clamp(32px,4vw,72px)] leading-[0.98]">
            <span className="serif-i block text-aqua">{cp.accent}</span>
            <span className="display block">{cp.heading}</span>
          </h2>
        </div>
        <div className="md:col-span-5">
          <p className="caps-sm text-white/80 max-w-[420px]">{body || cp.body || G5_BODY}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/contact?topic=${encodeURIComponent(topic)}`} className="btn bg-white text-navy hover:bg-aqua hover:text-white">
              {cp.buttonLabel} <ArrowNE className="w-2.5 h-2.5" />
            </Link>
            <a href={contact.phoneHref} className="btn btn-line text-white hover:bg-white! hover:text-navy!">
              {contact.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
