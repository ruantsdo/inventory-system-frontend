import { Group, Text, ThemeIcon } from "@mantine/core";
import type { ReactNode } from "react";

export function DetailSectionHeader({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <Group gap="xs" mb="sm">
      <ThemeIcon size="sm" radius="sm" style={{ background: "var(--primary)" }} variant="filled">
        {icon}
      </ThemeIcon>
      <Text fw={700} size="sm" c="var(--text-main)">
        {label}
      </Text>
    </Group>
  );
}

export function DetailInfoRow({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <Group justify="flex-start" align="flex-start" gap="xs" wrap="nowrap">
      <Text size="xs" c="dimmed" style={{ minWidth: 145, flexShrink: 0 }}>
        {label}:
      </Text>
      <Text size="xs" c="var(--text-main)" fw={500} component="div">
        {value ?? <span style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>—</span>}
      </Text>
    </Group>
  );
}
