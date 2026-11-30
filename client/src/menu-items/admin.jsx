// assets
import AuditOutlined from '@ant-design/icons/AuditOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';

// ==============================|| MENU ITEMS - ADMINISTRATION (admin only) ||============================== //

const admin = {
  id: 'group-admin',
  title: 'Administration',
  type: 'group',
  adminOnly: true,
  children: [
    {
      id: 'review',
      title: 'Review Queue',
      type: 'item',
      url: '/review',
      icon: AuditOutlined
    },
    {
      id: 'users',
      title: 'Users',
      type: 'item',
      url: '/users',
      icon: TeamOutlined
    }
  ]
};

export default admin;
