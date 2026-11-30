// assets
import ContainerOutlined from '@ant-design/icons/ContainerOutlined';
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';
import CalendarOutlined from '@ant-design/icons/CalendarOutlined';

// ==============================|| MENU ITEMS - TENDER MANAGEMENT ||============================== //

const tenders = {
  id: 'group-tenders',
  title: 'Tender Management',
  type: 'group',
  children: [
    {
      id: 'tenders',
      title: 'Tenders',
      type: 'item',
      url: '/tenders',
      icon: ContainerOutlined
    },
    {
      id: 'documents',
      title: 'Documents',
      type: 'item',
      url: '/documents',
      icon: FileTextOutlined
    },
    {
      id: 'calendar',
      title: 'Deadline Calendar',
      type: 'item',
      url: '/calendar',
      icon: CalendarOutlined
    }
  ]
};

export default tenders;
