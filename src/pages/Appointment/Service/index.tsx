import { type ServiceItem } from '@/models/appointment';
import { Button, Modal, Popconfirm, Space, Table, Tag, message } from 'antd';
import { useEffect } from 'react';
import { useModel } from 'umi';
import ServiceForm from './Form';
import '../index.less';

const ServicePage = () => {
	const { services, loadServices, deleteService, visible, setVisible, isEdit, setIsEdit, setRow } =
		useModel('appointment');

	useEffect(() => {
		loadServices();
	}, []);

	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
	};

	const columns = [
		{
			title: 'Tên dịch vụ',
			dataIndex: 'name',
			key: 'name',
			width: 200,
		},
		{
			title: 'Giá (VND)',
			dataIndex: 'price',
			key: 'price',
			width: 150,
			render: (price: number) => <Tag color='gold'>{formatCurrency(price)}</Tag>,
		},
		{
			title: 'Thời gian thực hiện (phút)',
			dataIndex: 'duration',
			key: 'duration',
			width: 180,
			align: 'center' as const,
			render: (duration: number) => <span>{duration} phút</span>,
		},
		{
			title: 'Mô tả',
			dataIndex: 'description',
			key: 'description',
			width: 300,
			ellipsis: true,
		},
		{
			title: 'Thao tác',
			key: 'action',
			width: 180,
			align: 'center' as const,
			render: (record: ServiceItem) => (
				<Space>
					<Button
						className='action-btn'
						onClick={() => {
							setRow(record);
							setIsEdit(true);
							setVisible(true);
						}}
					>
						Sửa
					</Button>
					<Popconfirm
						title='Bạn có chắc muốn xóa dịch vụ này?'
						onConfirm={() => {
							deleteService(record.id);
							message.success('Xóa dịch vụ thành công!');
						}}
						okText='Xóa'
						cancelText='Hủy'
					>
						<Button className='action-btn'>Xóa</Button>
					</Popconfirm>
				</Space>
			),
		},
	];

	return (
		<div>
			<Button
				type='primary'
				style={{ marginBottom: 16 }}
				onClick={() => {
					setRow(undefined);
					setIsEdit(false);
					setVisible(true);
				}}
			>
				Thêm dịch vụ
			</Button>

			<Table dataSource={services} columns={columns} rowKey='id' bordered />

			<Modal
				destroyOnClose
				footer={false}
				title={isEdit ? 'Sửa dịch vụ' : 'Thêm dịch vụ'}
				visible={visible}
				onCancel={() => setVisible(false)}
				width={600}
			>
				<ServiceForm />
			</Modal>
		</div>
	);
};

export default ServicePage;
