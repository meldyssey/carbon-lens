import { Activity } from "@/types";
import { columns } from "./activity-list-columns";
import { DataTable } from "../ui/data-table";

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
