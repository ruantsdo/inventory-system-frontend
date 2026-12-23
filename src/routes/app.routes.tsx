import type { RouteObject } from "react-router";
import { AppLayout } from "../layouts/AppLayout";
import {
  AuditsPage,
  BatchesPage,
  CreateUserPage,
  EditUserPage,
  HomePage,
  ItemsPage,
  ItemTypesPage,
  LocationsPage,
  ManufacturersPage,
  SuppliersPage,
  UsersDashboardPage,
} from "../pages/app";
import { NotFoundPage } from "../public/pages";
import { PermissionGuard } from "./guards";

export const appRoutes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "dashboard", element: <HomePage /> },
      {
        path: "users/create",
        element: (
          <PermissionGuard permission="users.create">
            <CreateUserPage />
          </PermissionGuard>
        ),
      },
      {
        path: "users/edit/:userId",
        element: (
          <PermissionGuard permission="users.update">
            <EditUserPage />
          </PermissionGuard>
        ),
      },
      {
        path: "users/dashboard",
        element: (
          <PermissionGuard permission="users.view">
            <UsersDashboardPage />
          </PermissionGuard>
        ),
      },
      {
        path: "audits",
        element: (
          <PermissionGuard permission="audit.view">
            <AuditsPage />
          </PermissionGuard>
        ),
      },
      {
        path: "manufacturers",
        element: (
          <PermissionGuard permission="manufacturers.view">
            <ManufacturersPage />
          </PermissionGuard>
        ),
      },
      {
        path: "suppliers",
        element: (
          <PermissionGuard permission="suppliers.view">
            <SuppliersPage />
          </PermissionGuard>
        ),
      },
      {
        path: "item-types",
        element: (
          <PermissionGuard permission="item_types.view">
            <ItemTypesPage />
          </PermissionGuard>
        ),
      },
      {
        path: "items",
        element: (
          <PermissionGuard permission="items.view">
            <ItemsPage />
          </PermissionGuard>
        ),
      },
      {
        path: "batches",
        element: (
          <PermissionGuard permission="batches.view">
            <BatchesPage />
          </PermissionGuard>
        ),
      },
      {
        path: "locations",
        element: (
          <PermissionGuard permission="locations.view">
            <LocationsPage />
          </PermissionGuard>
        ),
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
];
