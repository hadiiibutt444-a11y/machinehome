export function EquipmentIllustration({ slug }: { slug: string }) {
  const compressor = slug.includes("compressor");
  const lift = slug.includes("lift");
  const wheel = slug.includes("tyre") || slug.includes("wheel") || slug.includes("nitrogen");
  return (
    <svg viewBox="0 0 240 160" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="h-full w-full text-steel" aria-hidden="true">
      <path d="M28 140h184" className="text-border" />
      {compressor ? <>
        <rect x="43" y="78" width="150" height="46" rx="21" className="fill-equipment-surface" />
        <path d="M64 124v10m110-10v10M58 78V60h40v18m-28-18V39h25v22m-17-22V30h34v9m-18 0h16v39m-42-30H50v29m63-22h44v23m-44-12h44m-10-15V42h20v35" />
        <circle cx="80" cy="132" r="8" /><circle cx="165" cy="132" r="8" /><circle cx="170" cy="88" r="6" className="text-electric" /><path d="M170 88l3-3M88 43v13m-6-13v13m18-13v13" />
      </> : lift ? <>
        <path d="M48 135V26h17v109m111 0V26h17v109M40 135h33m95 0h33M65 37h111" />
        <path d="M65 105h25v-9h60v9h26M74 84l11-25h68l13 25v15H74V84Z" className="fill-equipment-surface" />
        <path d="M83 81h74m-67-19-5 19m64-19 8 19" /><circle cx="91" cy="99" r="7"/><circle cx="151" cy="99" r="7"/><path d="M56 47v59m128-59v59" className="text-electric" />
      </> : wheel ? <>
        <path d="M57 135V78h80v57H57Z" className="fill-equipment-surface"/><path d="M50 135h95M72 78V48h16v30m-8-30V28h65v14h-50M112 78V60h24v18"/>
        <circle cx="163" cy="91" r="33"/><circle cx="163" cy="91" r="20"/><circle cx="163" cy="91" r="6"/><path d="m163 71 0 14m20 6h-14m-6 20V97m-20-6h14M66 95h43m-43 9h27" className="text-electric"/>
      </> : <>
        <rect x="60" y="34" width="123" height="94" rx="3" className="fill-equipment-surface"/><path d="M54 135h134M73 128v7m95-7v7M71 49h47v36H71V49Zm10 42h28m-38 10h47m-47 9h47m16-61h34m-34 8h34m-34 8h34m-34 8h34m-34 8h34m-34 8h34m-34 8h34m-34 8h34"/><circle cx="88" cy="66" r="8" className="text-electric"/><path d="M104 59h7m-7 9h7"/>
      </>}
    </svg>
  );
}