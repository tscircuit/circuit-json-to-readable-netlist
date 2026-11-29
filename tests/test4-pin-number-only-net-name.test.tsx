import { expect, test } from "bun:test"
import { convertCircuitJsonToReadableNetlist } from "lib/convertCircuitJsonToReadableNetlist"
import { generateNetName } from "lib/generateNetName"
import { renderCircuit } from "tests/fixtures/render-circuit"

test("generateNetName handles pin_number-only ports and empty candidate phrases without crashing", () => {
  const circuitJson = renderCircuit(
    <board width="10mm" height="10mm" routingDisabled>
      <chip name="U1" footprint="soic4" />
      <chip name="U2" footprint="soic4" />
      <trace from=".U1 > .pin3" to=".U2 > .pin1" />
    </board>,
  ).map((element) =>
    element.type === "source_port"
      ? { ...element, name: "", port_hints: undefined }
      : element,
  )

  const netlist = convertCircuitJsonToReadableNetlist(circuitJson)
  expect(netlist).toContain("NET: U1_pin3")
  expect(netlist).toContain("- pin3: NETS(U1_pin3)")

  expect(
    generateNetName({
      circuitJson,
      connectedIds: ["source_trace_orphan"],
    }),
  ).toBe("source_trace_orphan")
})
