import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Role, RoleName } from '../roles/role.entity';
import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
    constructor(
        @InjectRepository(Role) private roleRepo: Repository<Role>,
        @InjectRepository(User) private userRepo: Repository<User>,
        @InjectRepository(Store) private storeRepo: Repository<Store>,
        @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
    ) { }

    async onApplicationBootstrap() {
        const adminExists = await this.userRepo.findOne({ where: { email: 'sushma16@gmail.com' } });
        if (adminExists) { console.log('ℹ️ Karnataka seed already applied, skipping.'); return; }
        await this.ratingRepo.createQueryBuilder().delete().execute();
        await this.storeRepo.createQueryBuilder().delete().execute();
        await this.userRepo.createQueryBuilder().delete().execute();
        console.log('🗑️ Cleared all existing data');
        for (const name of Object.values(RoleName)) {
            if (!await this.roleRepo.findOne({ where: { name } }))
                await this.roleRepo.save(this.roleRepo.create({ name }));
        }
        const adminRole = await this.roleRepo.findOne({ where: { name: RoleName.ADMIN } });
        const userRole = await this.roleRepo.findOne({ where: { name: RoleName.USER } });
        const ownerRole = await this.roleRepo.findOne({ where: { name: RoleName.STORE_OWNER } });
        const pwd = await bcrypt.hash('Karna@1234', 10);
        const apwd = await bcrypt.hash('Sushma@1234', 10);

        // ── Admin ──
        await this.userRepo.save(this.userRepo.create({
            name: 'Sushma Cheekati System Admin',
            email: 'sushma16@gmail.com',
            address: '12 MG Road, Bengaluru, Karnataka 560001',
            password: apwd, role: adminRole,
        }));

        // ── 6 Store Owners ──
        const ownerDefs = [
            { name: 'Ramesh Kumar Gowda Proprietor', email: 'rameshkgowda16@gmail.com', address: '45 Koramangala 1st Block, Bengaluru, Karnataka 560034' },
            { name: 'Suresh Venkatesh Patil Merchant', email: 'sureshvpatil22@gmail.com', address: '23 Jayanagar 4th Block, Bengaluru, Karnataka 560041' },
            { name: 'Priya Narayana Sharma Trader', email: 'priyansharm09@gmail.com', address: '78 Indiranagar 12th Main, Bengaluru, Karnataka 560038' },
            { name: 'Vijay Kumar Shetty Business', email: 'vijaykshett33@gmail.com', address: '15 Vijayanagar 2nd Stage, Mysuru, Karnataka 570017' },
            { name: 'Anita Reddy Kamath Merchant', email: 'anitarkamat44@gmail.com', address: '56 Gokul Road Vidyanagar, Hubli, Karnataka 580031' },
            { name: 'Harish Hegde Bhat Entrepreneur', email: 'harishhbhat55@gmail.com', address: '34 Hampankatta Main Road, Mangaluru, Karnataka 575001' },
        ];
        const owners: User[] = [];
        for (const d of ownerDefs)
            owners.push(await this.userRepo.save(this.userRepo.create({ ...d, password: pwd, role: ownerRole })));

        // ── 50 Normal Users ──
        const userDefs = [
            { name: 'Arun Prasad Murthy Kumar', email: 'arunpmkumar01@gmail.com', address: '101 BTM Layout 2nd Stage, Bengaluru, Karnataka 560076' },
            { name: 'Suresh Venkatesh Narayana Rao', email: 'sureshvnrao02@gmail.com', address: '55 Koramangala 5th Block, Bengaluru, Karnataka 560095' },
            { name: 'Meena Reddy Sharma Venkata', email: 'meenarshao03@gmail.com', address: '23 Yeshwanthpur, Bengaluru, Karnataka 560022' },
            { name: 'Kavitha Shivakumari Patil', email: 'kavithaspati04@gmail.com', address: '78 Indiranagar 1st Stage, Bengaluru, Karnataka 560038' },
            { name: 'Ravi Shankar Naik Patil', email: 'ravishnpatil05@gmail.com', address: '34 Malleshwaram 8th Cross, Bengaluru, Karnataka 560003' },
            { name: 'Priya Venkataraman Sharma', email: 'priyavsharm06@gmail.com', address: '56 Rajajinagar 2nd Block, Bengaluru, Karnataka 560010' },
            { name: 'Vijay Narayana Murthy Singh', email: 'vijayhnmsingh07@gmail.com', address: '89 Basavanagudi N R Colony, Bengaluru, Karnataka 560019' },
            { name: 'Anita Krishnamurthy Gowda Rao', email: 'anitakgrao08@gmail.com', address: '67 HSR Layout Sector 1, Bengaluru, Karnataka 560102' },
            { name: 'Girish Basavanna Kumar Prasad', email: 'girishbkumar09@gmail.com', address: '14 Marathahalli Bridge Road, Bengaluru, Karnataka 560037' },
            { name: 'Sunita Basavanagowda Naik', email: 'sunitabnaik10@gmail.com', address: '90 Whitefield Main Road, Bengaluru, Karnataka 560066' },
            { name: 'Deepak Narayanappa Bhat Kamath', email: 'deepaknbhat11@gmail.com', address: '31 Yelahanka New Town, Bengaluru, Karnataka 560064' },
            { name: 'Nandini Lakshminarayan Shetty', email: 'nandinilshet12@gmail.com', address: '55 Hebbal Outer Ring Road, Bengaluru, Karnataka 560024' },
            { name: 'Rajesh Krishnappa Sharma Naik', email: 'rajeshksharm13@gmail.com', address: '77 Electronic City Phase 1, Bengaluru, Karnataka 560100' },
            { name: 'Shruthi Basavamma Naik Patil', email: 'shruthibnaik14@gmail.com', address: '43 Bannerghatta Road JP Nagar, Bengaluru, Karnataka 560078' },
            { name: 'Mahesh Linganna Bhat Kumar', email: 'maheshlbkum15@gmail.com', address: '22 Vijayanagar 1st Stage, Bengaluru, Karnataka 560040' },
            { name: 'Pooja Venkataramma Singh Rao', email: 'poojavamsingh16@gmail.com', address: '66 Ulsoor Lake Road, Bengaluru, Karnataka 560008' },
            { name: 'Naveen Krishnamurthy Gowda Rao', email: 'naveenkgrao17@gmail.com', address: '88 Vijayanagar 2nd Stage, Mysuru, Karnataka 570017' },
            { name: 'Sindhu Subramanya Hegde Kamath', email: 'sindhushegde18@gmail.com', address: '19 Hunsur Road Kuvempunagar, Mysuru, Karnataka 570023' },
            { name: 'Praveen Siddappa Nair Kamath', email: 'praveenskamath19@gmail.com', address: '37 Chamundipuram, Mysuru, Karnataka 570004' },
            { name: 'Bhavana Thimmappa Ravi Rao', email: 'bhavanathrao20@gmail.com', address: '52 Saraswathipuram, Mysuru, Karnataka 570009' },
            { name: 'Kiran Venkatesha Murthy Gowda', email: 'kiranvmurthy21@gmail.com', address: '41 Gokul Road, Hubli, Karnataka 580030' },
            { name: 'Deepa Krishnappa Swamy Rao', email: 'deepakswamy22@gmail.com', address: '73 Vidyanagar Main Road, Hubli, Karnataka 580031' },
            { name: 'Harish Veerappa Naik Linganna', email: 'harishvnaik23@gmail.com', address: '18 Navanagar, Hubli, Karnataka 580025' },
            { name: 'Suma Channabasavanna Nair', email: 'sumacnair24@gmail.com', address: '84 Deshpande Nagar, Hubli, Karnataka 580029' },
            { name: 'Lokesh Thimmaiah Bhat Hegde', email: 'lokestbhegde25@gmail.com', address: '27 Hampankatta Main Road, Mangaluru, Karnataka 575001' },
            { name: 'Chandana Basavanna Murthy Rao', email: 'chandabmrao26@gmail.com', address: '63 Kadri Hills Road, Mangaluru, Karnataka 575004' },
            { name: 'Naresh Basavanna Kumar Reddy', email: 'nareshbkred27@gmail.com', address: '46 Bejai Church Road, Mangaluru, Karnataka 575004' },
            { name: 'Reshma Munikrishna Patil Hegde', email: 'reshmamunipatil28@gmail.com', address: '95 Bunts Hostel Road, Mangaluru, Karnataka 575003' },
            { name: 'Dinesh Shivappa Gowda Shetty', email: 'dineshshgwdsht29@gmail.com', address: '38 Tilakwadi, Belagavi, Karnataka 590006' },
            { name: 'Geeta Ananthakrishna Nair Rao', email: 'geetaanknair30@gmail.com', address: '71 Camp Area, Belagavi, Karnataka 590001' },
            { name: 'Rakesh Manjunath Singh Pramod', email: 'rakeshmsingh31@gmail.com', address: '25 Gandhi Nagar, Belagavi, Karnataka 590009' },
            { name: 'Shalini Basavanna Kumar Hegde', email: 'shalinibkhegde32@gmail.com', address: '59 Shahapur Colony, Belagavi, Karnataka 590003' },
            { name: 'Ganesh Nagaraja Naik Murthy', email: 'ganeshnnaik33@gmail.com', address: '83 Siddhartha Nagar, Tumakuru, Karnataka 572103' },
            { name: 'Latha Veeranna Gowda Reddy', email: 'lathavgwdred34@gmail.com', address: '17 Siddalingapura, Tumakuru, Karnataka 572101' },
            { name: 'Umesh Virupaksha Bhat Patil', email: 'umeshvbpatil35@gmail.com', address: '62 Tippu Sultan Road, Tumakuru, Karnataka 572101' },
            { name: 'Vidya Ramakrishnappa Kamath', email: 'vidyarkamath36@gmail.com', address: '48 Hasanamba Layout, Hassan, Karnataka 573201' },
            { name: 'Rohan Shivakumar Swamy Nair', email: 'rohansswnair37@gmail.com', address: '76 Shankar Mutt Road, Hassan, Karnataka 573201' },
            { name: 'Pushpa Siddalinga Murthy Devi', email: 'pushpasmurthy38@gmail.com', address: '33 Jayanagar, Shivamogga, Karnataka 577201' },
            { name: 'Arjun Veerabhadra Patil Rao', email: 'arjunvprao39@gmail.com', address: '91 Vinoba Nagar, Shivamogga, Karnataka 577201' },
            { name: 'Meena Chandrashekha Kumar Rao', email: 'meenachkumar40@gmail.com', address: '54 Kuvempu Nagar, Shivamogga, Karnataka 577202' },
            { name: 'Sanjay Nagaraja Hegde Singh', email: 'sanjaynaghsin41@gmail.com', address: '29 Dajibanpet, Davanagere, Karnataka 577001' },
            { name: 'Rekha Manjunatha Shetty Bhat', email: 'rekhamshbhat42@gmail.com', address: '85 PJ Extension, Davanagere, Karnataka 577002' },
            { name: 'Akash Basavaraj Gowda Reddy', email: 'akashbgwdred43@gmail.com', address: '42 MCC B Block, Davanagere, Karnataka 577004' },
            { name: 'Varun Krishnappa Prasad Rao', email: 'vaurnkprao44@gmail.com', address: '67 Station Road, Udupi, Karnataka 576101' },
            { name: 'Shruti Maniappa Kamath Naik', email: 'shrutimknat45@gmail.com', address: '21 Rajangane, Udupi, Karnataka 576101' },
            { name: 'Mohit Shivappa Kumar Patil', email: 'mohitskpatil46@gmail.com', address: '58 Manipal Township, Udupi, Karnataka 576104' },
            { name: 'Pradeep Krishnappa Murthy Rao', email: 'pradeepkmrao47@gmail.com', address: '74 Nehru Nagar, Ballari, Karnataka 583103' },
            { name: 'Sarika Naganath Nair Swamy', email: 'sarikannsmy48@gmail.com', address: '36 Gandhi Nagar, Ballari, Karnataka 583101' },
            { name: 'Nikhil Shivanna Reddy Kumar', email: 'nikhilsrkumar49@gmail.com', address: '93 Gandhinagar, Vijayapura, Karnataka 586101' },
            { name: 'Divya Basavanna Patil Gowda', email: 'divyabpgowda50@gmail.com', address: '47 Shahu Colony, Bidar, Karnataka 585401' },
        ];
        const normalUsers: User[] = [];
        for (const d of userDefs)
            normalUsers.push(await this.userRepo.save(this.userRepo.create({ ...d, password: pwd, role: userRole })));

        // ── 30 Stores ──
        const storeDefs = [
            { name: 'Fresh Vegetable Market Koramangala', email: 'freshvegmarket.kora@gmail.com', address: '12 Koramangala 5th Block, Bengaluru, Karnataka 560095', owner: owners[0] },
            { name: 'Srinivasa Electronics Mobile Store', email: 'srinivasaelectrnblr@gmail.com', address: '34 Commercial Street, Bengaluru, Karnataka 560001', owner: owners[0] },
            { name: 'Kaveri Silk Sarees and Textiles', email: 'kaverisilkblr@gmail.com', address: '56 Avenue Road, Bengaluru, Karnataka 560002', owner: owners[0] },
            { name: 'Namma Bengaluru Grocery and Store', email: 'nammablrgrocery@gmail.com', address: '78 Jayanagar 4th Block, Bengaluru, Karnataka 560041', owner: owners[0] },
            { name: 'Bangalore Fresh Organic Food Shop', email: 'blrorganicfoodshop@gmail.com', address: '90 HSR Layout 5th Sector, Bengaluru, Karnataka 560102', owner: owners[0] },
            { name: 'Jayanagar Bakery and Sweet House', email: 'jayanagarsweets.blr@gmail.com', address: '23 Jayanagar 4th Block South, Bengaluru, Karnataka 560041', owner: owners[1] },
            { name: 'Cauvery Handicrafts Souvenirs Shop', email: 'cauveryhandicrafts@gmail.com', address: '67 MG Road, Bengaluru, Karnataka 560001', owner: owners[1] },
            { name: 'Bengaluru Modern Pharmacy Medical', email: 'blrmodernpharmacy@gmail.com', address: '89 Indiranagar 12th Main, Bengaluru, Karnataka 560038', owner: owners[1] },
            { name: 'Chamundi Silk and Saree Emporium', email: 'chamundisilk.mysore@gmail.com', address: '33 Diwans Road, Mysuru, Karnataka 570001', owner: owners[2] },
            { name: 'Malnad Coffee Estates Direct Store', email: 'malnadcoffeeest@gmail.com', address: '77 Kuvempunagar, Mysuru, Karnataka 570023', owner: owners[2] },
            { name: 'Priya Fashion and Garments Boutique', email: 'priyafashiongarment@gmail.com', address: '99 Vijayanagar 1st Stage, Mysuru, Karnataka 570017', owner: owners[2] },
            { name: 'Heritage Handicraft and Decor Gallery', email: 'heritagehandicraft@gmail.com', address: '21 Chamundipuram, Mysuru, Karnataka 570004', owner: owners[2] },
            { name: 'Mysore Pak and Sweet Delights Store', email: 'mysorepakdelights@gmail.com', address: '43 Saraswathipuram, Mysuru, Karnataka 570009', owner: owners[3] },
            { name: 'Hubli Electrical Goods and Hardware', email: 'hublielectricals@gmail.com', address: '65 Gokul Road, Hubli, Karnataka 580030', owner: owners[3] },
            { name: 'Vijaya Farm Fresh Organic Store', email: 'vijayafarmfresh@gmail.com', address: '19 Vidyanagar, Hubli, Karnataka 580031', owner: owners[3] },
            { name: 'North Karnataka Masala Spice Store', email: 'northkarnatakamasala@gmail.com', address: '41 Navanagar, Hubli, Karnataka 580025', owner: owners[3] },
            { name: 'Udupi Brahmin Hotel Tiffin Centre', email: 'udupibrahmintiffin@gmail.com', address: '85 Car Street, Udupi, Karnataka 576101', owner: owners[4] },
            { name: 'Coastal Karnataka Seafood Store', email: 'coastalkarnseafood@gmail.com', address: '39 Bejai Church Road, Mangaluru, Karnataka 575004', owner: owners[4] },
            { name: 'Anita General Store and Provisions', email: 'anitageneralprov@gmail.com', address: '61 Bunts Hostel Road, Mangaluru, Karnataka 575003', owner: owners[4] },
            { name: 'Kodagu Coffee and Plantation Shop', email: 'kodagucoffeeplant@gmail.com', address: '12 School Road, Madikeri, Kodagu, Karnataka 571201', owner: owners[5] },
            { name: 'Bellary Iron and Steel Hardware Store', email: 'bellaryiron.steel@gmail.com', address: '78 Gandhi Nagar, Ballari, Karnataka 583101', owner: owners[5] },
        ];
        const stores: Store[] = [];
        for (const d of storeDefs)
            stores.push(await this.storeRepo.save(this.storeRepo.create(d)));

        // ── Ratings: first 30 users rate stores ──
        const ratingMatrix = [
            [0, 5], [0, 4], [1, 3], [1, 5], [2, 4], [2, 3], [3, 5], [3, 4], [4, 2], [4, 5],
            [5, 4], [5, 3], [6, 5], [6, 4], [7, 3], [7, 5], [8, 4], [8, 3], [9, 5], [9, 4],
            [10, 3], [10, 5], [11, 4], [11, 3], [12, 5], [12, 4], [13, 3], [13, 5], [14, 4], [14, 3],
            [15, 5], [15, 4], [16, 3], [16, 5], [17, 4], [17, 3], [18, 5], [18, 4], [19, 3], [19, 5],
            [20, 4], [20, 5], [21, 3], [21, 4], [22, 5], [22, 3], [23, 4], [23, 5], [24, 3], [24, 4],
            [25, 5], [25, 3], [26, 4], [26, 5], [27, 3], [27, 4], [28, 5], [28, 3], [29, 4], [29, 5],
        ];
        // Each pair is [storeIndex, rating value], rotated across normalUsers
        for (let i = 0; i < ratingMatrix.length; i++) {
            const [storeIdx, value] = ratingMatrix[i];
            const user = normalUsers[i % normalUsers.length];
            const store = stores[storeIdx % stores.length];
            const exists = await this.ratingRepo.findOne({ where: { user: { id: user.id }, store: { id: store.id } } });
            if (!exists) await this.ratingRepo.save(this.ratingRepo.create({ value, user, store }));
        }

        console.log('✅ Karnataka seed complete: 1 admin, 6 owners, 50 users, 30 stores, 60 ratings');
    }
}
