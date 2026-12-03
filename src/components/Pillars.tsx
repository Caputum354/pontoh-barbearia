const pillars = [
  { label: "Atendimento exclusivo", icon: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" },
  { label: "Produtos premium", icon: "M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6zM9 12l2 2 4-4" },
  { label: "Pontualidade e respeito", icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" },
  {
    label: "Resultados que impressionam",
    icon: "M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 6.5a2 2 0 0 1-2 1.7H7",
  },
];

export default function Pillars() {
  return (
    <section aria-label="Diferenciais" className="border-b border-line">
      <ul data-stagger className="mx-auto grid max-w-[1240px] grid-cols-1 gap-6 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p) => (
          <li key={p.label} className="flex items-center gap-4">
            <span className="grid h-12 w-12 flex-none place-items-center rounded-full border border-line-2">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D4A84B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d={p.icon} />
              </svg>
            </span>
            <span className="text-sm font-semibold uppercase leading-snug tracking-[0.08em]">{p.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
