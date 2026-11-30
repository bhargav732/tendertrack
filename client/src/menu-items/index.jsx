// project import
import dashboard from './dashboard';
import tenders from './tenders';
import admin from './admin';

// assets
import UserOutlined from '@ant-design/icons/UserOutlined';

const account = {
  id: 'group-account',
  title: 'Account',
  type: 'group',
  children: [{ id: 'profile', title: 'My Profile', type: 'item', url: '/profile', icon: UserOutlined }]
};

// ==============================|| MENU ITEMS ||============================== //

const menuItems = {
  items: [dashboard, tenders, admin, account]
};

export default menuItems;
