import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './src/models/User.model.js';
import Hostel from './src/models/Hostel.model.js';
import Room from './src/models/Room.model.js';
import Contract from './src/models/Contract.model.js';
import Invoice from './src/models/Invoice.model.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Promise.all([
      User.deleteMany({}),
      Hostel.deleteMany({}),
      Room.deleteMany({}),
      Contract.deleteMany({}),
      Invoice.deleteMany({})
    ]);

    const passwordHash = await bcrypt.hash('123456', 10);

   
    const [landlord, tenant1, tenant2] = await User.insertMany([
      {
        fullName: 'Nguyễn Văn Hùng',
        email: 'chunhatro.hung@gmail.com',
        phone: '0912345678',
        password: passwordHash,
        role: 'landlord'
      },
      {
        fullName: 'Trần Bùi Thanh Tùng',
        email: 'tung.tran@student.edu.vn',
        phone: '0987654321',
        password: passwordHash,
        role: 'tenant'
      },
      {
        fullName: 'Lê Hoàng Nam',
        email: 'nam.le@student.edu.vn',
        phone: '0978112233',
        password: passwordHash,
        role: 'tenant'
      }
    ]);

    const [hostelAoSen, hostelTrieuKhuc] = await Hostel.insertMany([
      {
        name: 'Nhà trọ Xanh - Ngõ 2 Ao Sen',
        address: 'Số 14 Ngõ 2 Phố Ao Sen, Phường Mộ Lao, Quận Hà Đông, Hà Nội',
        landlordId: landlord._id
      },
      {
        name: 'Chung cư mini Ngõ 68 Triều Khúc',
        address: 'Số 22 Ngõ 68 Triều Khúc, Tân Triều, Thanh Trì, Hà Nội',
        landlordId: landlord._id
      }
    ]);

  
    const rooms = await Room.insertMany([
      {
        hostelId: hostelAoSen._id,
        roomNumber: 'P.201',
        floor: 2,
        area: 22,
        price: 3200000,
        status: 'Đang thuê',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Giường tủ', 'Ban công', 'Khóa vân tay'],
        lastElectricIndex: 1420,
        lastWaterIndex: 45
      },

      {
        hostelId: hostelAoSen._id,
        roomNumber: 'P.202',
        floor: 2,
        area: 20,
        price: 2900000,
        status: 'Đang thuê',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Kệ bếp'],
        lastElectricIndex: 980,
        lastWaterIndex: 31
      },

      {
        hostelId: hostelAoSen._id,
        roomNumber: 'P.301',
        floor: 3,
        area: 25,
        price: 3500000,
        status: 'Trống',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Ban công thoáng', 'Tủ lạnh', 'Máy giặt chung'],
        lastElectricIndex: 610,
        lastWaterIndex: 19
      },

      {
        hostelId: hostelTrieuKhuc._id,
        roomNumber: 'P.102',
        floor: 1,
        area: 18,
        price: 2600000,
        status: 'Đang sửa',
        amenities: ['Nóng lạnh', 'Gác xép'],
        lastElectricIndex: 500,
        lastWaterIndex: 15
      },

      {
        hostelId: hostelAoSen._id,
        roomNumber: 'P.101',
        floor: 1,
        area: 17,
        price: 2300000,
        status: 'Trống',
        amenities: ['Nóng lạnh', 'Giường tủ', 'Kệ bếp', 'Để xe tầng 1'],
        lastElectricIndex: 420,
        lastWaterIndex: 18
      },

      {
        hostelId: hostelAoSen._id,
        roomNumber: 'P.103',
        floor: 1,
        area: 19,
        price: 2500000,
        status: 'Trống',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Giường tủ', 'Cửa sổ thoáng'],
        lastElectricIndex: 340,
        lastWaterIndex: 14
      },

      {
        hostelId: hostelAoSen._id,
        roomNumber: 'P.203',
        floor: 2,
        area: 23,
        price: 3100000,
        status: 'Trống',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Ban công', 'Kệ bếp'],
        lastElectricIndex: 515,
        lastWaterIndex: 21
      },

      {
        hostelId: hostelAoSen._id,
        roomNumber: 'P.302',
        floor: 3,
        area: 27,
        price: 3800000,
        status: 'Trống',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Tủ lạnh', 'Ban công rộng', 'Khóa vân tay'],
        lastElectricIndex: 310,
        lastWaterIndex: 12
      },

      {
        hostelId: hostelAoSen._id,
        roomNumber: 'P.401',
        floor: 4,
        area: 30,
        price: 4200000,
        status: 'Trống',
        amenities: ['Full nội thất', 'Điều hòa', 'Tủ lạnh', 'Máy giặt riêng', 'Sân phơi'],
        lastElectricIndex: 190,
        lastWaterIndex: 8
      },

      
      {
        hostelId: hostelTrieuKhuc._id,
        roomNumber: 'P.104',
        floor: 1,
        area: 16,
        price: 2200000,
        status: 'Trống',
        amenities: ['Nóng lạnh', 'Gác xép', 'Wifi tốc độ cao'],
        lastElectricIndex: 280,
        lastWaterIndex: 11
      },

      {
        hostelId: hostelTrieuKhuc._id,
        roomNumber: 'P.204',
        floor: 2,
        area: 21,
        price: 2800000,
        status: 'Trống',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Gác xép cao', 'Kệ bếp'],
        lastElectricIndex: 390,
        lastWaterIndex: 16
      },

      {
        hostelId: hostelTrieuKhuc._id,
        roomNumber: 'P.205',
        floor: 2,
        area: 24,
        price: 3300000,
        status: 'Trống',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Ban công', 'Giường tủ'],
        lastElectricIndex: 215,
        lastWaterIndex: 9
      },

      {
        hostelId: hostelTrieuKhuc._id,
        roomNumber: 'P.303',
        floor: 3,
        area: 26,
        price: 3600000,
        status: 'Đang sửa',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Tủ lạnh', 'Thang máy'],
        lastElectricIndex: 440,
        lastWaterIndex: 17
      },

      {
        hostelId: hostelTrieuKhuc._id,
        roomNumber: 'P.304',
        floor: 3,
        area: 29,
        price: 4000000,
        status: 'Trống',
        amenities: ['Điều hòa', 'Nóng lạnh', 'Tủ lạnh', 'Máy giặt chung', 'Thang máy'],
        lastElectricIndex: 260,
        lastWaterIndex: 10
      },

      {
        hostelId: hostelTrieuKhuc._id,
        roomNumber: 'P.402',
        floor: 4,
        area: 32,
        price: 4500000,
        status: 'Trống',
        amenities: ['Full nội thất', 'Điều hòa', 'Tủ lạnh', 'Máy giặt riêng', 'Thang máy', 'Ban công rộng'],
        lastElectricIndex: 150,
        lastWaterIndex: 7
      }

    ]);


    const [contract1, contract2] = await Contract.insertMany([
      {
        roomId: rooms[0]._id,
        tenantId: tenant1._id,
        startDate: new Date('2026-09-01'),
        endDate: new Date('2027-08-31'),
        deposit: 3200000,
        monthlyRent: 3200000,
        electricPrice: 3800,
        waterPrice: 25000,
        serviceFee: 120000,
        status: 'Hiệu lực'
      },
      {
        roomId: rooms[1]._id,
        tenantId: tenant2._id,
        startDate: new Date('2026-09-01'),
        endDate: new Date('2027-08-31'),
        deposit: 2900000,
        monthlyRent: 2900000,
        electricPrice: 3800,
        waterPrice: 25000,
        serviceFee: 120000,
        status: 'Hiệu lực'
      }
    ]);

   
    await Invoice.insertMany([
      {
        roomId: rooms[0]._id,
        contractId: contract1._id,
        tenantId: tenant1._id,
        month: 10,
        year: 2026,
        oldElectric: 1350,
        newElectric: 1420,
        electricPrice: 3800,
        oldWater: 41,
        newWater: 45,      
        waterPrice: 25000,
        roomRent: 3200000,
        serviceFee: 120000,
        totalAmount: 3686000,
        isPaid: true,
        paidAt: new Date('2026-11-03')
      },
      {
        roomId: rooms[1]._id,
        contractId: contract2._id,
        tenantId: tenant2._id,
        month: 10,
        year: 2026,
        oldElectric: 920,
        newElectric: 980,  
        electricPrice: 3800,
        oldWater: 28,
        newWater: 31,      
        waterPrice: 25000,
        roomRent: 2900000,
        serviceFee: 120000,
        totalAmount: 3323000,
        isPaid: false  
      }
    ]);

    console.log('Seed dữ liệu thành công!');
    process.exit(0);
  } catch (err) {
    console.error('Lỗi seed data:', err);
    process.exit(1);
  }
};

seedDatabase();