import { Activity } from "@/types";
import { DataTable } from "./activity-list-data-table";
import { columns } from "./activity-list-columns";

export default function ActivityList({
  activities,
}: {
  activities: Activity[];
}) {
  const data = activities;
  return (
    <>
      <DataTable columns={columns} data={data} />
    </>
  );
}
