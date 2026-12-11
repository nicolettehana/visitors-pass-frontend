import { Fragment, useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  ButtonGroup,
  Container,
  FormControl,
  FormLabel,
  HStack,
  Icon,
  Input,
  InputGroup,
  InputLeftElement,
  Progress,
  SkeletonText,
  Stack,
  Switch,
  Text,
  Tooltip,
} from "@chakra-ui/react";
import { FaEdit } from "react-icons/fa";
import {
  MdChevronRight,
  MdExpandMore,
  MdOutlineAddCircleOutline,
  MdSearch,
} from "react-icons/md";
import Main from "../../../components/core/semantics/Main";
import Section from "../../../components/core/semantics/Section";
import {
  elementCounter,
  Table,
  TableContainer,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "../../../components/core/Table";
import { useFetchRooms } from "../../../hooks/roomQueries";

// ---------- helpers ----------
const STATUS = {
  vacant: { label: "Vacant", bg: "green.50", bar: "green" },
  partial: { label: "Partially occupied", bg: "orange.50", bar: "orange" },
  full: { label: "Fully occupied", bg: "red.50", bar: "red" },
  unknown: { label: "Capacity not set", bg: "gray.50", bar: "gray" },
};

const getStatus = (room) => {
  const { capacity, occupied } = room;
  if (capacity == null || capacity <= 0) return "unknown";
  const occ = occupied ?? 0;
  if (occ === 0) return "vacant";
  if (occ >= capacity) return "full";
  return "partial";
};

const ROOM_TYPE_COLORS = {
  Minister: "purple",
  Secretary: "purple",
  Chairman: "blue",
  Officer: "teal",
  Adviser: "cyan",
  Department: "gray",
  "P.A.": "pink",
  "P.S.": "pink",
};
const typeColor = (name) => ROOM_TYPE_COLORS[name] ?? "gray";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "vacant", label: "Vacant" },
  { key: "partial", label: "Partial" },
  { key: "full", label: "Full" },
  { key: "unknown", label: "Not set" },
];

// ---------- occupancy cell ----------
const OccupancyCell = ({ room }) => {
  const status = getStatus(room);
  if (status === "unknown") {
    return (
      <Text fontSize="sm" color="gray.500">
        Not set
      </Text>
    );
  }
  const occ = room.occupied ?? 0;
  const vacantSeats = room.capacity - occ;
  return (
    <Tooltip label={`${occ} occupied of ${room.capacity}`}>
      <Box minW="140px">
        <HStack justify="space-between" mb={1}>
          <Text fontSize="sm" fontWeight="semibold">
            {occ} / {room.capacity}
          </Text>
          <Text fontSize="xs" color={vacantSeats > 0 ? "green.700" : "red.600"}>
            {vacantSeats > 0 ? `${vacantSeats} vacant` : "Full"}
          </Text>
        </HStack>
        <Progress
          value={(occ / room.capacity) * 100}
          size="xs"
          rounded="full"
          colorScheme={STATUS[status].bar}
        />
      </Box>
    </Tooltip>
  );
};

// ---------- row ----------
const RoomRow = ({ row, number }) => {
  const status = getStatus(row);
  return (
    <Tr bg={STATUS[status].bg} _hover={{ filter: "brightness(0.97)" }}>
      <Td>{number}</Td>
      <Td fontWeight="semibold">{row.name}</Td>
      <Td>
        <Badge colorScheme={typeColor(row.roomType?.name)}>
          {row.roomType?.name}
        </Badge>
      </Td>
      <Td>
        <OccupancyCell room={row} />
      </Td>
      <Td>
        <Button variant="outline" minW="auto" bg="white" size="xs">
          <FaEdit />
        </Button>
      </Td>
    </Tr>
  );
};

// ---------- page ----------
const RoomsPage = () => {
  const roomsQuery = useFetchRooms();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [grouped, setGrouped] = useState(true);
  const [collapsed, setCollapsed] = useState({});

  const rooms = roomsQuery?.data?.data ?? [];

  const toggleGroup = (id) =>
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));

  // counts for the filter buttons
  const counts = useMemo(() => {
    const c = { all: rooms.length, vacant: 0, partial: 0, full: 0, unknown: 0 };
    rooms.forEach((r) => {
      c[getStatus(r)]++;
    });
    return c;
  }, [rooms]);

  // search + status filter
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter((r) => {
      if (filter !== "all" && getStatus(r) !== filter) return false;
      if (!q) return true;
      return (
        r.name?.toLowerCase().includes(q) ||
        r.roomType?.name?.toLowerCase().includes(q)
      );
    });
  }, [rooms, search, filter]);

  // group by room type, ordered by the type's sortOrder
  const groups = useMemo(() => {
    const map = new Map();
    filtered.forEach((r) => {
      const t = r.roomType;
      if (!map.has(t.id)) map.set(t.id, { type: t, rooms: [] });
      map.get(t.id).rooms.push(r);
    });

    const result = [...map.values()].sort(
      (a, b) => a.type.sortOrder - b.type.sortOrder,
    );

    let start = 0; // running Sl. No. across groups
    result.forEach((g) => {
      g.rooms.sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true }),
      );
      g.start = start;
      start += g.rooms.length;
      g.summary = { vacant: 0, partial: 0, full: 0, unknown: 0 };
      g.rooms.forEach((r) => g.summary[getStatus(r)]++);
    });
    return result;
  }, [filtered]);

  const renderBody = () => {
    if (roomsQuery.isPending) {
      return new Array(10).fill(null).map((_, i) => (
        <Tr key={i}>
          <Td colSpan={5}>
            <SkeletonText noOfLines={1} />
          </Td>
        </Tr>
      ));
    }

    if (filtered.length === 0) {
      return (
        <Tr>
          <Td colSpan={5}>
            <Text textAlign="center" color="gray.500" py={6}>
              No rooms match your search.
            </Text>
          </Td>
        </Tr>
      );
    }

    if (!grouped) {
      return filtered.map((row, index) => (
        <RoomRow key={row.id} row={row} number={elementCounter(index)} />
      ));
    }

    return groups.map((g) => {
      // while searching, ignore collapsed state so matches never hide
      const isOpen = search.trim() ? true : !collapsed[g.type.id];
      const s = g.summary;
      return (
        <Fragment key={g.type.id}>
          <Tr
            bg="gray.100"
            cursor="pointer"
            onClick={() => toggleGroup(g.type.id)}
          >
            <Td colSpan={5} py={2}>
              <HStack spacing={3}>
                <Icon as={isOpen ? MdExpandMore : MdChevronRight} boxSize={5} />
                <Badge colorScheme={typeColor(g.type.name)} fontSize="sm">
                  {g.type.name}
                </Badge>
                <Text fontSize="sm" color="gray.600">
                  {g.rooms.length} room{g.rooms.length > 1 ? "s" : ""}
                </Text>
                {s.vacant > 0 && (
                  <Badge colorScheme="green">{s.vacant} vacant</Badge>
                )}
                {s.partial > 0 && (
                  <Badge colorScheme="orange">{s.partial} partial</Badge>
                )}
                {s.full > 0 && <Badge colorScheme="red">{s.full} full</Badge>}
              </HStack>
            </Td>
          </Tr>
          {isOpen &&
            g.rooms.map((row, i) => (
              <RoomRow key={row.id} row={row} number={g.start + i + 1} />
            ))}
        </Fragment>
      );
    });
  };

  return (
    <Main>
      <Section>
        <Container maxW="container.xl">
          <Stack spacing={6} p={6}>
            {/* Toolbar */}
            <Stack
              direction={{ base: "column", md: "row" }}
              justify="space-between"
              align={{ base: "stretch", md: "center" }}
              spacing={4}
            >
              <HStack spacing={6} flexWrap="wrap">
                <InputGroup maxW="320px">
                  <InputLeftElement pointerEvents="none">
                    <MdSearch />
                  </InputLeftElement>
                  <Input
                    placeholder="Search room or room type…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </InputGroup>

                <FormControl display="flex" alignItems="center" w="auto">
                  <FormLabel htmlFor="group-toggle" mb="0" fontSize="sm">
                    Group by type
                  </FormLabel>
                  <Switch
                    id="group-toggle"
                    isChecked={grouped}
                    onChange={(e) => setGrouped(e.target.checked)}
                  />
                </FormControl>
              </HStack>

              <Button variant="brand" leftIcon={<MdOutlineAddCircleOutline />}>
                Add Room
              </Button>
            </Stack>

            {/* Status filters */}
            <ButtonGroup size="sm" isAttached variant="outline" flexWrap="wrap">
              {FILTERS.map((f) => (
                <Button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  colorScheme={filter === f.key ? "blue" : "gray"}
                  variant={filter === f.key ? "solid" : "outline"}
                >
                  {f.label} ({counts[f.key]})
                </Button>
              ))}
            </ButtonGroup>

            {/* Table */}
            <TableContainer>
              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Sl. No.</Th>
                    <Th>Room</Th>
                    <Th>Room Type</Th>
                    <Th>Occupancy</Th>
                    <Th>Action</Th>
                  </Tr>
                </Thead>
                <Tbody>{renderBody()}</Tbody>
              </Table>
            </TableContainer>
          </Stack>
        </Container>
      </Section>
    </Main>
  );
};

export default RoomsPage;
