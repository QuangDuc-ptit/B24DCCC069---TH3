import { Button, Form, Input, InputNumber, message } from 'antd';
import { useEffect } from 'react';
import { useModel } from 'umi';

const ServiceForm = () => {
	const { row, isEdit, setVisible, addService, updateService, loadServices } = useModel('appointment');
	const [form] = Form.useForm();

	useEffect(() => {
		if (isEdit && row) {
			form.setFieldsValue({
				name: row.name,
				price: row.price,
				duration: row.duration,
				description: row.description,
			});
		}
	}, []);

	const onFinish = (values: any) => {
		if (isEdit && row) {
			updateService({ ...values, id: row.id });
			message.success('Cập nhật dịch vụ thành công!');
		} else {
			addService(values);
			message.success('Thêm dịch vụ thành công!');
		}
		setVisible(false);
		loadServices();
	};

	return (
		<Form form={form} layout='vertical' onFinish={onFinish}>
			<Form.Item
				label='Tên dịch vụ'
				name='name'
				rules={[{ required: true, message: 'Vui lòng nhập tên dịch vụ!' }]}
			>
				<Input placeholder='Nhập tên dịch vụ' />
			</Form.Item>

			<Form.Item label='Giá (VND)' name='price' rules={[{ required: true, message: 'Vui lòng nhập giá!' }]}>
				<InputNumber
					min={0}
					step={10000}
					style={{ width: '100%' }}
					placeholder='Nhập giá dịch vụ'
					formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
					parser={(value: any) => value.replace(/,/g, '')}
				/>
			</Form.Item>

			<Form.Item
				label='Thời gian thực hiện (phút)'
				name='duration'
				rules={[{ required: true, message: 'Vui lòng nhập thời gian!' }]}
			>
				<InputNumber min={5} max={480} style={{ width: '100%' }} placeholder='Nhập thời gian (phút)' />
			</Form.Item>

			<Form.Item label='Mô tả' name='description'>
				<Input.TextArea rows={3} placeholder='Nhập mô tả dịch vụ' />
			</Form.Item>

			<div className='form-footer'>
				<Button htmlType='submit' type='primary'>
					{isEdit ? 'Cập nhật' : 'Thêm mới'}
				</Button>
				<Button onClick={() => setVisible(false)} style={{ marginLeft: 8 }}>
					Hủy
				</Button>
			</div>
		</Form>
	);
};

export default ServiceForm;
