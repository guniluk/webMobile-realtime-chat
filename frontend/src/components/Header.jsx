import { Flex } from "@chakra-ui/react";
import { ColorModeButton } from "./ui/color-mode";
import { Text } from "@chakra-ui/react";
import { Image } from "@chakra-ui/react";

const Header = () => {
  return (
    <Flex py={12} justifyContent="center" alignItems="center">
      <Image src="/favicon.svg" alt="logo" w={50} h={50} mr={4} />
      <Text fontSize="4xl" fontWeight="bold" textAlign="center">
        BLOG and CHAT
      </Text>
      <ColorModeButton position="absolute" top={12} right={4} />
    </Flex>
  );
};

export default Header;
