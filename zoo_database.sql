-- phpMyAdmin SQL Dump
-- version 4.9.5
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Nov 29, 2025 at 02:14 PM
-- Server version: 5.7.24
-- PHP Version: 7.4.1

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `zoo_database`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE `admin` (
  `admin_id` int(11) NOT NULL,
  `firstname` varchar(255) NOT NULL,
  `lastname` varchar(255) NOT NULL,
  `gender` enum('Male','Female') NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('LOCATION_ADMIN','EVENT_ADMIN','NEWS_ADMIN','ANIMAL_ADMIN','SUPER_ADMIN') NOT NULL DEFAULT 'EVENT_ADMIN',
  `email` varchar(255) DEFAULT NULL,
  `phone_number` char(10) DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `login_count` int(10) UNSIGNED NOT NULL DEFAULT '0',
  `last_login_ip` varchar(45) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`admin_id`, `firstname`, `lastname`, `gender`, `username`, `password`, `role`, `email`, `phone_number`, `last_login_at`, `login_count`, `last_login_ip`, `created_at`) VALUES
(1, 'Jimmy', 'Nolan', 'Male', 'jimmy.nolan', '$2b$10$qc6tUvXMuBoG2MtXa3LsUe1cNDx9LnsucHILoGMMEIm/BIxwJh.W2', 'LOCATION_ADMIN', 'JimmyNolan@gmail.com', '0999999999', '2025-08-29 06:04:11', 3, '127.0.0.1', '2025-08-29 14:08:09'),
(3, 'Natnicha', 'Inkongngnam', 'Female', 'natnicha', '$2b$10$hLTxwWPn6heys702bEQCKu3C2OCveD8yK7l6sclxGUWYW7eAHqQx6', 'SUPER_ADMIN', 'Natnicha@gmail.com', '0999999999', '2025-11-29 21:00:51', 181, '127.0.0.1', '2025-08-29 14:08:09'),
(4, 'Thonkhao', 'Limthong', 'Female', 'thonkhao', '$2b$10$iBcMc387XQc7xxtu8nxEeOabCltTpx.TwbtI8DFDZO9D0xVpJqosS', 'SUPER_ADMIN', 'Thonkhao@gmail.com', '0999999999', '2025-09-26 23:26:10', 34, '127.0.0.1', '2025-08-29 14:08:09'),
(17, 'Emily', 'Johnson', 'Female', 'emily.johnson', '$2b$10$KpjcAfMNktUlMT1DzjAkBOxrNeXKhlDqfSlcY0glcBjLHUb9zktT6', 'ANIMAL_ADMIN', 'emily.johnson@example.com', '0819876543', NULL, 0, NULL, '2025-08-29 14:08:09'),
(19, 'Olivia', 'Brown', 'Female', 'olivia.brown', '$2b$10$s2XC8.9gaEmOiYuyUlwpFe0VHIoYvIYY8HX1ZCOn6sE/CbsiHc2ii', 'EVENT_ADMIN', 'olivia.brown@example.com', '0824459900', '2025-08-30 19:14:44', 18, '127.0.0.1', '2025-08-29 14:08:09'),
(21, 'Sarah', 'Davis', 'Female', 'sarah.davis', '$2b$10$1YyvtXaKk.fjdaWN/QxjUeBUN1EcI6nVDbZ4eOZpGUoALcDJarfKO', 'LOCATION_ADMIN', 'sarah.davis@example.com', '0831123344', '2025-09-26 23:26:14', 9, '127.0.0.1', '2025-08-29 14:08:09'),
(22, 'Benjamin', 'Clark', 'Male', 'benjamin.clark', '$2b$10$E3U2vNboB2CWrbgYFsO0pumjHF2jYnT8VWU1tEjS9tD.o6Z.BwPi.', 'NEWS_ADMIN', 'benjamin.clark@example.com', '0866678899', '2025-11-29 20:52:52', 40, '127.0.0.1', '2025-08-29 17:46:53');

-- --------------------------------------------------------

--
-- Table structure for table `animals`
--

CREATE TABLE `animals` (
  `animals_id` int(11) NOT NULL,
  `locations_id` int(11) DEFAULT NULL,
  `species_id` int(11) DEFAULT NULL,
  `animals_category` enum('Mammals','Birds','Reptiles','Amphibians','Aquatic Animals') NOT NULL,
  `animals_image` varchar(255) NOT NULL,
  `animals_name` varchar(100) NOT NULL,
  `animals_title` varchar(150) NOT NULL,
  `animals_desciption` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `animals`
--

INSERT INTO `animals` (`animals_id`, `locations_id`, `species_id`, `animals_category`, `animals_image`, `animals_name`, `animals_title`, `animals_desciption`) VALUES
(1, 51, 1, 'Mammals', 'uploads/sr0jxlbc1opm3to5e9fduziuf.png', 'Simba', 'Panthera leo', 'The lion is one of the big cats in the genus Panthera and a member of the family Felidae.'),
(2, 54, 3, 'Mammals', 'uploads/oxdu8q5zh5n2w6kbeu1tbv5l4.jpg', 'Dumbo', 'Elephas maximus', 'Elephants are the largest existing land animals, known for their intelligence and memory.'),
(3, 54, 4, 'Mammals', 'uploads/lgnli8x06ioggtwn4el3x063w.jpg', 'Longneck', 'Giraffa camelopardalis', 'Giraffes are African even-toed ungulates, the tallest living terrestrial animals.'),
(4, 51, 2, 'Mammals', 'uploads/ygu0kdurj7h2026q3jv5uo3hl.jpg', 'Shere Khan', 'Panthera tigris', 'The tiger is the largest living cat species and a member of the genus Panthera.'),
(5, 53, 12, 'Birds', 'uploads/lvo38xm7ykqkdogi3t5tj2o1h.png', 'Rio', 'Green-winged Macaw', 'Macaws are long-tailed, often colorful New World parrots.'),
(6, 55, 21, 'Reptiles', 'uploads/jv0k9w6uyaj5kdtgdzj6a8po1.png', 'Snapper', 'Crocodylus porosus', 'Crocodiles are large semiaquatic reptiles that live throughout the tropics.'),
(7, NULL, 23, 'Reptiles', 'uploads/cd8ylsl8beql7oqv4ii8jm15c.jpg', 'Greenie', 'Iguana iguana', 'Iguanas are herbivorous lizards native to Central and South America. '),
(8, 62, 31, 'Aquatic Animals', 'uploads/kqq4ljkx78dt30ixsv6r09ehf.png', 'Nemo', 'Amphiprion ocellaris', 'Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. Clownfish are small tropical fish known for their bright orange color and symbiotic relationship with sea anemones. '),
(9, 55, 32, 'Amphibians', 'uploads/w494i2clfbjgw1zdrlhf16poo.jpg', 'Hopper', 'Rana temporaria', 'Frogs are amphibians known for their jumping abilities, croaking sounds, and bulging eyes.'),
(10, 52, 6, 'Mammals', 'uploads/dky4urywmyb3zbc7tdl1a6fog.jpg', 'Koko', 'Pongo abelii', 'A calm and curious Sumatran orangutan famous for agility and expressive behavior.'),
(11, 62, 36, 'Aquatic Animals', 'uploads/usxq9qllxgfmzrfbjl1im4lqg.jpg', 'Coco', 'Eudyptes chrysocome', 'A lively Rockhopper penguin recognized by its signature yellow eyebrow crests. Coco is energetic and adventurous, frequently hopping across rocks and showing off its agility. It has a bold personality and is always one of the first penguins to explore new toys or enrichments.');

-- --------------------------------------------------------

--
-- Table structure for table `animal_species`
--

CREATE TABLE `animal_species` (
  `species_id` int(11) NOT NULL,
  `species_category` enum('Mammals','Birds','Reptiles','Amphibians','Aquatic Animals') NOT NULL,
  `species_name` varchar(100) NOT NULL,
  `icon_path` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `animal_species`
--

INSERT INTO `animal_species` (`species_id`, `species_category`, `species_name`, `icon_path`) VALUES
(1, 'Mammals', 'Lion', '/icon_animal/icon-lion.svg'),
(2, 'Mammals', 'Tiger', '/icon_animal/icon-tiger.svg'),
(3, 'Mammals', 'Elephant', '/icon_animal/icon-elephant.svg'),
(4, 'Mammals', 'Giraffe', '/icon_animal/icon-giraffe.svg'),
(5, 'Mammals', 'Zebra', '/icon_animal/icon-zebra.svg'),
(6, 'Mammals', 'Monkey', '/icon_animal/icon-monkey.svg'),
(7, 'Mammals', 'Orangutan', '/icon_animal/icon-orangutan.svg'),
(8, 'Mammals', 'Meerkat', '/icon_animal/icon-meerkat.svg'),
(9, 'Mammals', 'Deer', '/icon_animal/icon-deer.svg'),
(10, 'Mammals', 'Hippopotamus', '/icon_animal/icon-hippopotamus.svg'),
(11, 'Mammals', 'Tapir', '/icon_animal/icon-tapir.svg'),
(12, 'Birds', 'Macaw', '/icon_animal/icon-macaw.svg'),
(13, 'Birds', 'Hornbill', '/icon_animal/icon-hornbill.svg'),
(14, 'Birds', 'Owl', '/icon_animal/icon-owl.svg'),
(15, 'Birds', 'Eagle', '/icon_animal/icon-eagle.svg'),
(16, 'Birds', 'Flamingo', '/icon_animal/icon-flamingo.svg'),
(17, 'Birds', 'Peacock', '/icon_animal/icon-peacock.svg'),
(18, 'Birds', 'Pelican', '/icon_animal/icon-pelican.svg'),
(19, 'Birds', 'Parrot', '/icon_animal/icon-parrot.svg'),
(20, 'Birds', 'Ostrich', '/icon_animal/icon-ostrich.svg'),
(21, 'Reptiles', 'Crocodile', '/icon_animal/icon-crocodile.svg'),
(22, 'Reptiles', 'Tortoise', '/icon_animal/icon-tortoise.svg'),
(23, 'Reptiles', 'Iguana', '/icon_animal/icon-iguana.svg'),
(24, 'Reptiles', 'Python', '/icon_animal/icon-python.svg'),
(25, 'Reptiles', 'Monitor Lizard', '/icon_animal/icon-monitor-lizard.svg'),
(26, 'Aquatic Animals', 'Koi Fish', '/icon_animal/icon-koi-fish.svg'),
(27, 'Aquatic Animals', 'Arapaima', '/icon_animal/icon-arapaima.svg'),
(28, 'Aquatic Animals', 'Stingray', '/icon_animal/icon-stingray.svg'),
(29, 'Aquatic Animals', 'Turtle', '/icon_animal/icon-turtle.svg'),
(30, 'Aquatic Animals', 'Catfish', '/icon_animal/icon-catfish.svg'),
(31, 'Aquatic Animals', 'Clownfish', '/icon_animal/icon-clownfish.svg'),
(32, 'Amphibians', 'Frog', '/icon_animal/icon-frog.svg'),
(33, 'Amphibians', 'Salamander', '/icon_animal/icon-salamander.svg'),
(34, 'Amphibians', 'Toad', '/icon_animal/icon-toad.svg'),
(35, 'Mammals', 'Rhino', '/icon_animal/icon-rhino.svg'),
(36, 'Birds', 'Penguin', '/icon_animal/icon-penguin.svg');

-- --------------------------------------------------------

--
-- Table structure for table `category_icons`
--

CREATE TABLE `category_icons` (
  `category_id` int(11) NOT NULL,
  `category_name` enum('Bus stop','Store','Toilet','First aid room','Landmark','Animals') NOT NULL,
  `icon_path` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `category_icons`
--

INSERT INTO `category_icons` (`category_id`, `category_name`, `icon_path`) VALUES
(1, 'Bus stop', 'icon_category/icon-bus-stop.svg'),
(2, 'Store', 'icon_category/icon-store.svg'),
(3, 'Toilet', 'icon_category/icon-toilet.svg'),
(4, 'First aid room', 'icon_category/icon-first-aid-room.svg'),
(5, 'Landmark', 'icon_category/icon-landmark.svg'),
(6, 'Animals', '');

-- --------------------------------------------------------

--
-- Table structure for table `events`
--

CREATE TABLE `events` (
  `events_id` int(11) NOT NULL,
  `locations_id` int(11) DEFAULT NULL,
  `events_category` enum('Festivals','Animals') NOT NULL,
  `events_date_start` date NOT NULL,
  `events_date_end` date NOT NULL,
  `events_image` varchar(255) NOT NULL,
  `events_name` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
  `events_title` varchar(150) CHARACTER SET utf8mb4 NOT NULL,
  `events_time_start` time NOT NULL,
  `events_time_end` time NOT NULL,
  `events_description` text CHARACTER SET utf8mb4 NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `events`
--

INSERT INTO `events` (`events_id`, `locations_id`, `events_category`, `events_date_start`, `events_date_end`, `events_image`, `events_name`, `events_title`, `events_time_start`, `events_time_end`, `events_description`) VALUES
(1, 60, 'Festivals', '2025-11-27', '2025-11-30', 'uploads/x5bncofauzfven1tg9f4qh8bd.jpg', 'Zoo Anniversary Celebration', '20th Zoo Anniversary Celebration', '10:00:00', '18:00:00', 'Celebrate 20 years of Khon Kaen Zoo with live shows, lucky draws, food trucks, and fireworks at sunset.'),
(4, 53, 'Animals', '2025-11-12', '2025-11-13', 'uploads/racjp94oiigddx6c4g0im9cma.png', 'Meet the Macaws', 'Meet the Macaws', '01:00:00', '02:00:00', 'Get up close with our colorful macaws and learn fun facts from the zookeeper.'),
(5, 51, 'Animals', '2025-11-08', '2025-11-20', 'uploads/y6kxz7uz1qemuos6pucvrbm0n.jpg', 'Lion Feeding Time', 'Lion Feeding Time', '07:00:00', '11:30:00', 'Watch the lions enjoy their favorite snacks while our staff explains their behavior.'),
(6, 62, 'Animals', '2025-11-20', '2025-11-30', 'uploads/liq34tto3tavysre7nn39g2jc.jpg', 'Penguin Play Hour ', 'Penguin Play Hour', '10:00:00', '11:30:00', 'Observe the penguins during their playtime and learn how we care for them. Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.Observe the penguins during their playtime and learn how we care for them.'),
(8, 62, 'Animals', '2025-12-01', '2025-12-05', 'uploads/j9kh3n5p7b3f5sgwt7r8qbgac.png', 'Otter Play Session', 'Otter Play Session', '11:30:00', '13:30:00', 'Enjoy the energy of our otter family while they play, solve enrichment puzzles, and interact with their keepers.'),
(9, 54, 'Animals', '2025-11-27', '2025-11-30', 'uploads/bzgaoe9qjuryygmvi73oyojkv.png', 'Elephant Bath & Care Demo', 'Elephant Bath & Care Demo', '06:30:00', '08:30:00', 'Discover how elephants are bathed, brushed, and cared for. Zookeepers will explain their daily routines and health care.'),
(10, 60, 'Festivals', '2025-11-25', '2025-11-28', 'uploads/zxyfaao2aypiyw3xut942b9yd.jpg', 'Lantern Night Festival', 'Lantern Night Festival', '22:30:00', '12:30:00', 'Join a breathtaking night filled with floating lanterns, soft music, and warm lights across the Sky Garden lawn. Visitors can release lanterns to make wishes, enjoy cultural performances, and experience a peaceful, romantic evening under the stars.'),
(11, 62, 'Animals', '2025-11-28', '2025-11-30', 'uploads/sfc1o6r58lcj1v17qlkalsfld.png', 'Feeding Show', 'Feeding Show', '18:30:00', '20:30:00', 'Watch our divers feed a wide variety of fish and marine animals inside the large aquarium while explaining their habitats and behaviors.'),
(12, 60, 'Festivals', '2025-12-10', '2025-12-10', 'uploads/ct92y3lgfg10cwwddtg9x4zpc.jpg', 'Animal Costume Parade', 'Animal Costume Parade', '07:00:00', '09:00:00', 'Enjoy a lively parade featuring performers dressed in vibrant animal-themed costumes. Families can join the fun, take photos, and celebrate wildlife in a joyful atmosphere.'),
(13, 60, 'Festivals', '2025-12-15', '2025-12-20', 'uploads/vwn8memvoipg6xnbdkgzp5ie7.png', 'Butterfly Garden Light Show', 'Butterfly Garden Light Show', '18:30:00', '20:30:00', 'Experience a magical night in the butterfly garden illuminated with soft glowing lights, floating lanterns, and relaxing nature music for a peaceful evening stroll.'),
(14, 60, 'Festivals', '2025-11-12', '2025-11-28', 'uploads/wcbdfba7ucwifinxt4j048xao.png', 'Pouring Water on Buddha', 'Pouring Water on Buddha', '08:00:00', '10:00:00', 'Join a serene and meaningful ceremony of pouring water over a Buddha statue for blessings, good fortune, and peace during Thai New Year.');

-- --------------------------------------------------------

--
-- Table structure for table `event_time_slots`
--

CREATE TABLE `event_time_slots` (
  `slot_id` int(11) NOT NULL,
  `events_id` int(11) NOT NULL,
  `time_start` time NOT NULL,
  `time_end` time NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `event_time_slots`
--

INSERT INTO `event_time_slots` (`slot_id`, `events_id`, `time_start`, `time_end`, `created_at`) VALUES
(79, 5, '07:00:00', '11:30:00', '2025-11-24 15:10:54'),
(80, 5, '13:00:00', '14:00:00', '2025-11-24 15:10:54'),
(81, 1, '10:00:00', '18:00:00', '2025-11-24 15:12:45'),
(82, 13, '18:30:00', '20:30:00', '2025-11-24 15:12:51'),
(83, 10, '22:30:00', '12:30:00', '2025-11-24 15:13:49'),
(84, 12, '07:00:00', '09:00:00', '2025-11-24 15:13:56'),
(85, 9, '06:30:00', '08:30:00', '2025-11-24 15:14:10'),
(86, 8, '11:30:00', '13:30:00', '2025-11-24 15:14:19'),
(87, 4, '01:00:00', '02:00:00', '2025-11-24 15:14:26'),
(89, 11, '18:30:00', '20:30:00', '2025-11-24 15:48:52'),
(94, 6, '10:00:00', '11:30:00', '2025-11-25 15:57:53'),
(95, 6, '13:00:00', '14:30:00', '2025-11-25 15:57:53'),
(96, 6, '16:30:00', '17:30:00', '2025-11-25 15:57:53'),
(97, 6, '21:30:00', '23:30:00', '2025-11-25 15:57:53'),
(98, 14, '08:00:00', '10:00:00', '2025-11-26 06:57:37'),
(99, 14, '13:30:00', '14:30:00', '2025-11-26 06:57:37');

-- --------------------------------------------------------

--
-- Table structure for table `feedback`
--

CREATE TABLE `feedback` (
  `feedback_id` int(11) NOT NULL,
  `rating` int(1) NOT NULL,
  `fullname` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `message` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `feedback`
--

INSERT INTO `feedback` (`feedback_id`, `rating`, `fullname`, `email`, `message`, `created_at`) VALUES
(8, 5, 'Pongsakorn Rattanapong', 'pongsakorn.r@example.com', 'I had a wonderful visit at Khon Kaen Zoo today. The environment was clean and the staff were very friendly. I especially enjoyed the elephant and giraffe zones—they were well maintained and easy to access. The overall atmosphere felt relaxing, and it’s definitely a place I would recommend to families and tourists.', '2025-11-19 19:36:44'),
(9, 3, 'Kanokwan Saelim', 'kanokwan.s@example.com', 'The zoo was enjoyable, and the animals looked healthy. However, some areas were a bit crowded, which made it difficult to take photos comfortably. The walking paths were nice, but a few spots could use more shade. Still, it was a pleasant experience overall.', '2025-11-19 19:36:44'),
(10, 4, 'Rattapoom Kittisakchai', 'rattapoom.k@example.com', 'I loved the natural scenery inside the zoo. The giraffe feeding was such a fun activity and the staff explained everything clearly. The only thing I wish for is more food stalls or drink stations, especially on hot days. Other than that, it was a great experience for me and my friends.', '2025-11-19 19:37:09'),
(11, 2, 'Malee Jaicharoen', 'malee.j@example.com', 'The visit was okay, but the weather was extremely hot and some signboards were difficult to read or located too far apart. I felt a bit confused navigating certain areas. The animals were cute, but overall the experience could be improved with better shading and clearer direction signs.', '2025-11-19 19:37:25'),
(12, 5, 'Pattarapon Thongchai', 'pattarapon.t@example.com', 'Had an amazing time with my family. The penguin show and tram ride were the highlights of our day. Everything looked well maintained and the atmosphere felt safe for kids. I really appreciate how family-friendly the zoo is, and we’ll definitely come back again.', '2025-11-19 19:37:40'),
(13, 1, 'Chanin Wongpreecha', 'chanin.w@example.com', 'The animals were nice, but the ticket line took far too long. There were many visitors and the queue system didn’t seem efficient. I hope the ticketing process can be improved in the future because it affected the enjoyment of the whole trip.', '2025-11-19 19:37:56'),
(14, 4, 'Thanathip Boonlert', 'thanathip.b@example.com', 'I enjoyed all the animal exhibits—especially the lion and tiger zones. The souvenir shop had many cute items and the price was reasonable. It was a bit hot while walking around, but overall the zoo offered a great experience and beautiful views.', '2025-11-19 19:38:12'),
(15, 5, 'Nichapa La-ongchai', 'nichapa.l@example.com', 'Everything exceeded my expectations. The staff were very polite, the facilities were clean, and the mobile QR map made it super easy to navigate the zoo. I could find every animal zone quickly, and the penguin parade was absolutely adorable. Highly recommended!', '2025-11-19 19:38:23'),
(20, 5, 'Mo', 'mooperreal@gmail.com', 'Heyyyyy Test', '2025-11-21 01:30:30');

-- --------------------------------------------------------

--
-- Table structure for table `locations`
--

CREATE TABLE `locations` (
  `locations_id` int(11) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `locations_image` varchar(255) NOT NULL,
  `locations_name` varchar(100) NOT NULL,
  `locations_title` varchar(155) NOT NULL,
  `coordinates_lat` decimal(10,6) NOT NULL,
  `coordinates_long` decimal(10,6) NOT NULL,
  `species_id` int(11) DEFAULT NULL,
  `is_available` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `locations`
--

INSERT INTO `locations` (`locations_id`, `category_id`, `locations_image`, `locations_name`, `locations_title`, `coordinates_lat`, `coordinates_long`, `species_id`, `is_available`) VALUES
(51, 6, 'uploads/ynxhg87qlzj1402pzwf9u5zon.png', 'Lion cage', 'Lion cage', '20.054383', '99.878403', 1, 1),
(52, 6, 'uploads/tr9bjg3dxzy94kv3i792em3pn.jpg', 'Monkey Cage', 'Monkey Cage', '20.053470', '99.877626', 6, 1),
(53, 6, 'uploads/xzyvv4g596e2wr9cqrr3j4y4d.jpg', 'Griffon cage', 'Griffon cage', '20.054153', '99.877028', 12, 0),
(54, 6, 'uploads/wia4bu4c8hbbs2fu5g7hbvhpc.jpg', 'Elephant cage', 'Elephant cage', '20.056697', '99.880192', 3, 1),
(55, 6, 'uploads/nla1vn0vq735ckcaz8vmgffpf.png', 'Crocodile Cage', 'Crocodile Cage', '20.052526', '99.878249', 21, 1),
(56, 2, 'uploads/tpysp77qwu52ebhnu92mixak5.jpg', 'Souvenir shop', 'Souvenir shop near landmark', '20.053921', '99.879120', NULL, 1),
(57, 1, 'uploads/z1i4zgfukyhhr91yozpzvx5m0.jpg', 'Shuttle route A → B', 'Shuttle route from Main Gate to Animal Zone', '20.053476', '99.878699', NULL, 1),
(58, 3, 'uploads/tkyixkeugrda0kfy8ggdky4s0.jpg', 'Toliet', 'Toilet near crocodile cage', '20.052393', '99.877690', NULL, 1),
(59, 4, 'uploads/n36armkgefrr1idy99ywlfkz0.jpg', 'First Aid Room', 'Emergency medical assistance point', '20.052822', '99.879268', NULL, 1),
(60, 5, 'uploads/skcx1rw0ztqh5cbep59goi5uc.jpg', 'Waterpark', 'waterpark', '20.053484', '99.879956', NULL, 1),
(61, 1, 'uploads/e15w6a2v7gcedwvyligewmxsw.jpg', 'Zoo Bus Stop', 'Shuttle pickup and drop-off point', '20.055811', '99.879853', NULL, 1),
(62, 6, 'uploads/mbhfh80ujupf313dhp52i5mjo.jpg', 'Penguin cage', 'Penguin cage', '20.055291', '99.878612', 36, 1);

-- --------------------------------------------------------

--
-- Table structure for table `news`
--

CREATE TABLE `news` (
  `news_id` int(11) NOT NULL,
  `news_category` enum('Announcements','Activities','Rewards','Animals') NOT NULL,
  `news_image` varchar(255) NOT NULL,
  `news_name` varchar(100) NOT NULL,
  `news_date` date NOT NULL,
  `news_description` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `news`
--

INSERT INTO `news` (`news_id`, `news_category`, `news_image`, `news_name`, `news_date`, `news_description`) VALUES
(1, 'Activities', 'uploads/cry4mppg7pz6bthzs7n2mlua9.jpg', 'Fun and Joy on National Children’s Day', '2025-01-11', 'Khon Kaen Zoo warmly invites families to join our grand celebration for National Children’s Day. The event will feature a variety of exciting activities, including entertaining performances from our intelligent animals such as parrots, elephants, and meerkats, each showing off their amazing talents. Children can participate in a creative drawing competition, fun educational games, and interactive workshops about wildlife conservation. Numerous gift booths will be available, offering toys, snacks, and souvenirs, ensuring that every child leaves with a smile and happy memories.'),
(2, 'Animals', 'uploads/iqr0d1y3u9y1m8epzeamgdbac.png', 'Welcome to the Adorable Penguin House', '2025-02-25', 'The long-awaited Penguin House at Khon Kaen Zoo is now officially open to the public! Visitors can get up close with the charming Humboldt penguins, a unique species native to the coasts of Chile and Peru. The new exhibit has been designed to replicate a cool, coastal environment, complete with rocky shores and crystal-clear waters, ensuring the penguins are comfortable and active. Guests will have the chance to learn fascinating facts about penguin behavior, breeding, and conservation efforts through interactive displays and guided tours. This is a must-see attraction for animal lovers of all ages.'),
(3, 'Announcements', 'uploads/pik5a7mzwra2c4tykaam1xbj5.png', 'Reptile House Closed for Renovation', '2025-08-05', 'We would like to inform all visitors that the Reptile House at Khon Kaen Zoo will be temporarily closed from January 25 to February 10, 2025, for essential maintenance and improvements. The renovation will include upgraded habitats, enhanced climate control systems, and improved lighting to better replicate the reptiles’ natural environments. During this period, our reptile species will be cared for in a secure off-exhibit area to ensure their well-being. We appreciate your understanding and look forward to welcoming you back to a refreshed and improved Reptile House.'),
(4, 'Rewards', 'uploads/gkzfrfdyuf9lg9ewenm7wqd45.jpg', 'Winners of the 2025 Zoo Photography Contest', '2025-11-17', 'Khon Kaen Zoo is pleased to announce the winners of our 2025 Zoo Photography Contest. After receiving over 300 breathtaking entries from talented photographers, the judging panel has selected the top three images that best captured the beauty of wildlife and nature. The first prize of 5,000 THB and a lifetime free zoo pass goes to Mr. Anan Chaiyaphum for his stunning shot of a hornbill in flight. Congratulations to all participants for their amazing contributions, and we hope to see your work in next year’s contest! Khon Kaen Zoo is pleased to announce the winners of our 2025 Zoo Photography Contest. After receiving over 300 breathtaking entries from talented photographers, the judging panel has selected the top three images that best captured the beauty of wildlife and nature. The first prize of 5,000 THB and a lifetime free zoo pass goes to Mr. Anan Chaiyaphum for his stunning shot of a hornbill in flight. Congratulations to all participants for their amazing contributions, and we hope to see your work in next year’s contest!');

-- --------------------------------------------------------

--
-- Table structure for table `visits`
--

CREATE TABLE `visits` (
  `id` int(11) NOT NULL,
  `date` date NOT NULL,
  `count` int(11) NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `visits`
--

INSERT INTO `visits` (`id`, `date`, `count`) VALUES
(1, '2025-11-22', 6),
(2, '2025-11-23', 1),
(3, '2025-11-24', 1),
(4, '2025-11-25', 2),
(5, '2025-11-26', 5);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`admin_id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `animals`
--
ALTER TABLE `animals`
  ADD PRIMARY KEY (`animals_id`),
  ADD KEY `fk_animal_location` (`locations_id`),
  ADD KEY `fk_animal_species` (`species_id`);

--
-- Indexes for table `animal_species`
--
ALTER TABLE `animal_species`
  ADD PRIMARY KEY (`species_id`);

--
-- Indexes for table `category_icons`
--
ALTER TABLE `category_icons`
  ADD PRIMARY KEY (`category_id`);

--
-- Indexes for table `events`
--
ALTER TABLE `events`
  ADD PRIMARY KEY (`events_id`),
  ADD KEY `fk_event_location` (`locations_id`);

--
-- Indexes for table `event_time_slots`
--
ALTER TABLE `event_time_slots`
  ADD PRIMARY KEY (`slot_id`),
  ADD KEY `events_id` (`events_id`);

--
-- Indexes for table `feedback`
--
ALTER TABLE `feedback`
  ADD PRIMARY KEY (`feedback_id`);

--
-- Indexes for table `locations`
--
ALTER TABLE `locations`
  ADD PRIMARY KEY (`locations_id`),
  ADD KEY `species_id` (`species_id`),
  ADD KEY `fk_locations_category` (`category_id`);

--
-- Indexes for table `news`
--
ALTER TABLE `news`
  ADD PRIMARY KEY (`news_id`);

--
-- Indexes for table `visits`
--
ALTER TABLE `visits`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin`
--
ALTER TABLE `admin`
  MODIFY `admin_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `animals`
--
ALTER TABLE `animals`
  MODIFY `animals_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `animal_species`
--
ALTER TABLE `animal_species`
  MODIFY `species_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `category_icons`
--
ALTER TABLE `category_icons`
  MODIFY `category_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `events`
--
ALTER TABLE `events`
  MODIFY `events_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `event_time_slots`
--
ALTER TABLE `event_time_slots`
  MODIFY `slot_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=100;

--
-- AUTO_INCREMENT for table `feedback`
--
ALTER TABLE `feedback`
  MODIFY `feedback_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `locations`
--
ALTER TABLE `locations`
  MODIFY `locations_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=63;

--
-- AUTO_INCREMENT for table `news`
--
ALTER TABLE `news`
  MODIFY `news_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `visits`
--
ALTER TABLE `visits`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `animals`
--
ALTER TABLE `animals`
  ADD CONSTRAINT `fk_animal_location` FOREIGN KEY (`locations_id`) REFERENCES `locations` (`locations_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_animal_species` FOREIGN KEY (`species_id`) REFERENCES `animal_species` (`species_id`) ON UPDATE CASCADE;

--
-- Constraints for table `events`
--
ALTER TABLE `events`
  ADD CONSTRAINT `fk_event_location` FOREIGN KEY (`locations_id`) REFERENCES `locations` (`locations_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `event_time_slots`
--
ALTER TABLE `event_time_slots`
  ADD CONSTRAINT `event_time_slots_ibfk_1` FOREIGN KEY (`events_id`) REFERENCES `events` (`events_id`) ON DELETE CASCADE;

--
-- Constraints for table `locations`
--
ALTER TABLE `locations`
  ADD CONSTRAINT `fk_locations_category` FOREIGN KEY (`category_id`) REFERENCES `category_icons` (`category_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `locations_ibfk_1` FOREIGN KEY (`species_id`) REFERENCES `animal_species` (`species_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
