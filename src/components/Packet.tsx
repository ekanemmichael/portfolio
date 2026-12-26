import { packet } from "@/data/portfolio";

/** The 16-byte HIL packet, drawn from the project's own test vector. */
export const Packet = () => (
  <figure className="flex h-full flex-col justify-between gap-10 rounded-2xl bg-white p-5 text-black sm:p-9">
    <figcaption className="text-lg font-semibold">One packet, 16 bytes on the wire</figcaption>
    <div className="grid grid-cols-4 gap-x-1.5 gap-y-6 sm:grid-cols-8">
      {packet.map((f, i) => (
        <div
          key={f.field}
          className={f.bytes.length === 4 ? "col-span-4" : f.bytes.length === 2 ? "col-span-2" : "col-span-1"}
        >
          <div className="flex gap-1.5">
            {f.bytes.map((b, j) => (
              <span
                key={j}
                className="grid h-14 min-w-0 flex-1 place-items-center rounded-md font-mono text-lg font-medium sm:h-16 sm:text-xl"
                style={{ background: ["#ff5a1f", "#ff9a6b", "#ff7ab0", "#e06be0", "#b98cff", "#d9d9de", "#8fa3ff"][i] }}
              >
                {b}
              </span>
            ))}
          </div>
          <p className="mt-2 break-words font-mono text-[13px] font-medium leading-tight">{f.field}</p>
          <p className="text-[13px] leading-tight text-black/65">{f.note}</p>
        </div>
      ))}
    </div>
    <div>
      <p className="font-medium">After COBS framing</p>
      <p className="mt-1 break-all font-mono text-[15px] leading-relaxed text-black/70">0d0207341204030201d4c3b2a10103d66a00</p>
    </div>
  </figure>
);
