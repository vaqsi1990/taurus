export type DemoShipment = {
  vin: string;
  containerNumber: string;
  vehicle: string;
  originPort: string;
  destinationPort: string;
  stageIndex: number;
  eta: string;
  demo: true;
  aliases?: readonly string[];
};

export const DEMO_SHIPMENTS_LIST: readonly DemoShipment[] = [
  {
    vin: "58ABZ1B19MU104821",
    containerNumber: "MSCU4829104",
    vehicle: "2021 Lexus ES 350",
    originPort: "Savannah, GA",
    destinationPort: "Poti, GE",
    stageIndex: 2,
    eta: "11 days",
    demo: true,
  },
  {
    vin: "4T1G11AK4NU642910",
    containerNumber: "HLXU9041227",
    vehicle: "2022 Toyota Camry SE",
    originPort: "Miami, FL",
    destinationPort: "Batumi, GE",
    stageIndex: 3,
    eta: "Arrived",
    demo: true,
    aliases: ["TAURUS2026"],
  },
];

export function findDemoShipment(rawCode: string): DemoShipment | null {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!code) return null;

  return (
    DEMO_SHIPMENTS_LIST.find(
      (item) =>
        item.vin.toUpperCase() === code ||
        item.containerNumber.toUpperCase() === code ||
        item.aliases?.some((alias) => alias.toUpperCase() === code)
    ) ?? null
  );
}
