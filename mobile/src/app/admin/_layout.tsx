import { RoleTabs } from '../../components/RoleTabs';

export default function AdminLayout() {
  return (
    <RoleTabs
      role="admin"
      screens={[
        ['index', 'Visão geral'],
        ['usuarios', 'Usuários'],
      ]}
    />
  );
}
