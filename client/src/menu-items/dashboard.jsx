// assets
import DashboardOutlined from '@ant-design/icons/DashboardOutlined';
import HistoryOutlined from '@ant-design/icons/HistoryOutlined';

// ==============================|| MENU ITEMS - DASHBOARD ||============================== //

const dashboard = {
  id: 'group-dashboard',
  title: 'Overview',
  type: 'group',
  children: [
    {
      id: 'dashboard',
      title: 'Dashboard',
      type: 'item',
      url: '/dashboard',
      icon: DashboardOutlined,
      breadcrumbs: false
    },
    {
      id: 'activity',
      title: 'Activity Log',
      type: 'item',
      url: '/activity',
      icon: HistoryOutlined
    }
  ]
};

export default dashboard;
