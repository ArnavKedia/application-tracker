import ApplicationRow from './ApplicationRow.jsx';

export default function ApplicationList({
  applications,
  busyId,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <ul className="app-list">
      {applications.map((application) => (
        <ApplicationRow
          key={application._id}
          application={application}
          busy={busyId === application._id}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </ul>
  );
}
