import {
  FaBoxes,
  FaChartBar,
  FaClipboardList,
  FaIndustry,
  FaLayerGroup,
  FaMapMarkerAlt,
  FaTachometerAlt,
  FaTags,
  FaTruck,
  FaUsers,
} from "react-icons/fa";
import type { NavItem } from "../../types/navigation";

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    icon: <FaTachometerAlt size={16} />,
    path: "/dashboard",
  },
  {
    label: "Itens",
    icon: <FaBoxes size={16} />,
    path: "/items",
    permission: "items.view",
  },
  {
    label: "Lotes",
    icon: <FaLayerGroup size={16} />,
    path: "/batches",
    permission: "batches.view",
  },
  {
    label: "Tipos de Itens",
    icon: <FaTags size={16} />,
    path: "/item-types",
    permission: "item_types.view",
  },
  {
    label: "Fabricantes",
    icon: <FaIndustry size={16} />,
    path: "/manufacturers",
    permission: "manufacturers.view",
  },
  {
    label: "Fornecedores",
    icon: <FaTruck size={16} />,
    path: "/suppliers",
    permission: "suppliers.view",
  },
  {
    label: "Locais de Estoque",
    icon: <FaMapMarkerAlt size={16} />,
    path: "/locations",
    permission: "locations.view",
  },
  {
    label: "Usuários",
    icon: <FaUsers size={16} />,
    path: "/users/dashboard",
    permission: "users.view",
  },
  {
    label: "Auditoria",
    icon: <FaClipboardList size={16} />,
    path: "/audits",
    permission: "audit.view",
  },
];

export const APP_LOGO_ICON = <FaChartBar size={16} className="text-white" />;
export const APP_NAME = "Gestão de Estoque";
