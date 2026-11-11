import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/shared/lib/orpc";

type DashboardPageProps = {
  userName?: string;
};

export function DashboardPage({ userName }: DashboardPageProps) {
  const privateData = useQuery(orpc.privateData.queryOptions());

  return (
    <div>
      <h1>Dashboard</h1>
      <p>Welcome {userName}</p>
      <p>API: {privateData.data?.message}</p>
    </div>
  );
}
