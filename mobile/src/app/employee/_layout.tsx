import { RoleTabs } from '../../components/RoleTabs';

export default function EmployeeLayout() {
  return <RoleTabs role="employee" screens={[['index', 'Agenda do dia']]} />;
}
