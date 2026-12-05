export function Disclaimer({ children }: { children?: React.ReactNode }) {
  return (
    <p
      role="note"
      className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2 text-sm leading-relaxed text-amber-100/85"
    >
      {children ??
        "Safety1 adalah alat bantu pertolongan pertama untuk orang awam, bukan pengganti diagnosis atau penanganan tenaga medis profesional."}
    </p>
  );
}