import { Routes } from "@angular/router";
import { LoginComponent } from "./pages/login.component";
import { DashboardComponent } from "./pages/dashboard.component";
import { RequestCreateComponent } from "./pages/request-create.component";
import { MyRequestsComponent } from "./pages/my-requests.component";
import { AccessRequestDetailComponent } from "./pages/access-request-detail.component";
import { ManagerApprovalsComponent } from "./pages/manager-approvals.component";
import { ManagerApprovalDetailComponent } from "./pages/manager-approval-detail.component";
import { PlaceholderComponent } from "./pages/placeholder.component";
import { LayoutComponent } from "./components/layout.component";
import { authGuard, loginGuard } from "./guards/auth.guard";

export const routes: Routes = [
  {
    path: "login",
    component: LoginComponent,
    canActivate: [loginGuard],
  },
  {
    path: "",
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: "dashboard",
        component: DashboardComponent,
      },
      {
        path: "request/create",
        component: RequestCreateComponent,
      },
      {
        path: "request/:id",
        component: AccessRequestDetailComponent,
        data: { title: "Access Request Details" },
      },
      {
        path: "requests",
        component: MyRequestsComponent,
        data: { title: "My Requests" },
      },
      {
        path: "approvals",
        component: ManagerApprovalsComponent,
        data: { title: "Approvals Queue" },
      },
      {
        path: "approvals/manager/:id",
        component: ManagerApprovalDetailComponent,
        data: { title: "Manager Approval" },
      },
      {
        path: "approvals/app-owner/:id",
        component: PlaceholderComponent,
        data: { title: "App Owner Approval" },
      },
      {
        path: "notifications",
        component: PlaceholderComponent,
        data: { title: "Notifications" },
      },
      {
        path: "admin/applications",
        component: PlaceholderComponent,
        data: { title: "Application Registry" },
      },
      {
        path: "admin/rules",
        component: PlaceholderComponent,
        data: { title: "Exception Rules" },
      },
      {
        path: "admin/audit",
        component: PlaceholderComponent,
        data: { title: "Audit Logs" },
      },
      {
        path: "admin/reminders",
        component: PlaceholderComponent,
        data: { title: "Reminder & Revocation Monitor" },
      },
      {
        path: "",
        redirectTo: "dashboard",
        pathMatch: "full",
      },
    ],
  },
  {
    path: "",
    redirectTo: "login",
    pathMatch: "full",
  },
];
