// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract ZeroFarm {
  mapping(address => uint256) public staked;
  mapping(address => uint256) public lastUpdate;
  mapping(address => uint256) public pendingRewards;
  uint256 public totalStaked;
  uint256 public rewardRate = 1e10;
  address public admin;
  event Staked(address indexed user, uint256 amount);
  event Unstaked(address indexed user, uint256 amount);
  event Claimed(address indexed user, uint256 reward);
  constructor() { admin = msg.sender; }
  function _update(address user) internal {
    if (staked[user] > 0 && lastUpdate[user] > 0) {
      uint256 elapsed = block.timestamp - lastUpdate[user];
      pendingRewards[user] += (staked[user] * rewardRate * elapsed) / 1e18;
    }
    lastUpdate[user] = block.timestamp;
  }
  function stake() external payable { require(msg.value > 0); _update(msg.sender); staked[msg.sender] += msg.value; totalStaked += msg.value; emit Staked(msg.sender, msg.value); }
  function unstake(uint256 amount) external {
    require(staked[msg.sender] >= amount); _update(msg.sender);
    staked[msg.sender] -= amount; totalStaked -= amount; payable(msg.sender).transfer(amount); emit Unstaked(msg.sender, amount);
  }
  function claimRewards() external {
    _update(msg.sender); uint256 r = pendingRewards[msg.sender];
    require(r > 0 && address(this).balance >= r, "no rewards");
    pendingRewards[msg.sender] = 0; payable(msg.sender).transfer(r); emit Claimed(msg.sender, r);
  }
  function fund() external payable {}
  function setRate(uint256 r) external { require(msg.sender == admin); rewardRate = r; }
}