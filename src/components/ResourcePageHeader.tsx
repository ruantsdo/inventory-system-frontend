import { Box, Button, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";
import { FaPlus, FaSync } from "react-icons/fa";

export interface ResourcePageHeaderProps {
  icon: ReactNode;
  title: string;
  description: string;
  loading: boolean;
  onRefresh: () => void;
  refreshBtnId: string;
  createLabel?: string;
  createBtnId?: string;
  onCreateNew?: () => void;
  canCreate?: boolean;
}

export function ResourcePageHeader({
  icon,
  title,
  description,
  loading,
  onRefresh,
  refreshBtnId,
  createLabel,
  createBtnId,
  onCreateNew,
  canCreate = true,
}: ResourcePageHeaderProps) {
  return (
    <Box className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <Box className="flex items-center gap-3">
        <Box
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: "color-mix(in srgb, var(--primary) 15%, transparent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
        <Box>
          <Title order={3} c="var(--text-main)">
            {title}
          </Title>
          <Text size="sm" c="var(--text-secondary)" mt={2}>
            {description}
          </Text>
        </Box>
      </Box>

      <Box className="flex gap-2">
        <Button
          id={refreshBtnId}
          leftSection={<FaSync size={13} />}
          radius="md"
          variant="outline"
          loading={loading}
          onClick={onRefresh}
          style={{ borderColor: "var(--border)", color: "var(--text-main)" }}
        >
          Atualizar
        </Button>
        {canCreate && onCreateNew && createLabel && (
          <Button
            id={createBtnId}
            leftSection={<FaPlus size={13} />}
            radius="md"
            onClick={onCreateNew}
          >
            {createLabel}
          </Button>
        )}
      </Box>
    </Box>
  );
}
