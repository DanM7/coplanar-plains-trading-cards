import { PackOpener } from "@/components/pack/PackOpener";

export default function PackPage() {
  return (
    <>
      <h1>Open a Pack</h1>
      <p style={{ color: "#a0aec0", textAlign: "center", marginBottom: "1rem" }}>
        Each foil pack contains 10 cards. Equal pull rates for now — rarity
        weighting comes later.
      </p>
      <PackOpener />
    </>
  );
}
